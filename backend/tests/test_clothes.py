import uuid
from fastapi import status

def test_create_clothing_success(client):
    payload = {
        "name": "Blue Denim Jacket",
        "image": "https://supabase.co/storage/v1/object/public/closet-images/denim.jpg",
        "description": "Fitted blue denim jacket",
        "category": "Topwear",
        "subcategory": "Jacket",
        "primary_color": "Blue",
        "secondary_color": "Silver",
        "pattern": "Solid",
        "material": "Denim",
        "brand": "Levis",
        "size": "M",
        "fit": "Regular",
        "season": "Autumn",
        "occasion": "Casual",
        "purchase_date": "2026-01-10",
        "favorite": True,
        "status": "Available",
        "ai_tags": {"tags": ["denim", "jacket", "blue"]},
        "ai_embedding": [0.12, -0.45, 0.89],
        "ai_confidence": 0.98,
        "ai_metadata": {"style": "casual"}
    }
    
    response = client.post("/api/v1/clothes", json=payload)
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert data["name"] == "Blue Denim Jacket"
    assert data["subcategory"] == "Jacket"
    assert data["category"] == "Topwear"
    assert "id" in data
    assert "user_id" in data


def test_create_clothing_invalid_subcategory(client):
    payload = {
        "name": "Invalid Subcategory Item",
        "image": "https://example.com/test.jpg",
        "category": "Topwear",
        "subcategory": "Socks",  # Socks is not a valid Topwear subcategory
        "primary_color": "Black",
        "season": "Summer",
        "occasion": "Casual"
    }
    response = client.post("/api/v1/clothes", json=payload)
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
    assert "socks" in response.text.lower()


def test_get_and_filter_clothes(client):
    # Create a couple of items first
    payload1 = {
        "name": "Summer White Tee",
        "image": "https://example.com/tee.jpg",
        "category": "Topwear",
        "subcategory": "T-Shirt",
        "primary_color": "White",
        "season": "Summer",
        "occasion": "Casual",
        "favorite": True
    }
    payload2 = {
        "name": "Winter Black Boots",
        "image": "https://example.com/boots.jpg",
        "category": "Footwear",
        "subcategory": "Boots",
        "primary_color": "Black",
        "season": "Winter",
        "occasion": "Casual",
        "favorite": False,
        "status": "In Laundry"
    }
    
    client.post("/api/v1/clothes", json=payload1)
    client.post("/api/v1/clothes", json=payload2)

    # 1. Fetch all
    response = client.get("/api/v1/clothes")
    assert response.status_code == status.HTTP_200_OK
    assert len(response.json()) >= 2

    # 2. Filter by Category
    response = client.get("/api/v1/clothes?category=Footwear")
    data = response.json()
    assert len(data) == 1
    assert data[0]["subcategory"] == "Boots"

    # 3. Filter by Favorite
    response = client.get("/api/v1/clothes?favorite=true")
    data = response.json()
    assert len(data) == 1
    assert data[0]["name"] == "Summer White Tee"

    # 4. Filter by Status
    response = client.get("/api/v1/clothes?status=In Laundry")
    data = response.json()
    assert len(data) == 1
    assert data[0]["name"] == "Winter Black Boots"

    # 5. Search
    response = client.get("/api/v1/clothes?search=boots")
    data = response.json()
    assert len(data) == 1
    assert data[0]["name"] == "Winter Black Boots"


def test_update_status_and_favorite(client):
    payload = {
        "name": "Formal Black Pants",
        "image": "https://example.com/pants.jpg",
        "category": "Bottomwear",
        "subcategory": "Trouser",
        "primary_color": "Black",
        "season": "All Season",
        "occasion": "Formal"
    }
    create_resp = client.post("/api/v1/clothes", json=payload)
    item_id = create_resp.json()["id"]

    # Partial Status Patch
    patch_resp = client.patch(f"/api/v1/clothes/{item_id}/status", json={"status": "In Laundry"})
    assert patch_resp.status_code == status.HTTP_200_OK
    assert patch_resp.json()["status"] == "In Laundry"

    # Favorite Toggle Patch
    fav_resp = client.patch(f"/api/v1/clothes/{item_id}/favorite", json={"favorite": True})
    assert fav_resp.status_code == status.HTTP_200_OK
    assert fav_resp.json()["favorite"] is True


def test_delete_clothing(client):
    payload = {
        "name": "Old Jacket",
        "image": "https://example.com/old.jpg",
        "category": "Topwear",
        "subcategory": "Jacket",
        "primary_color": "Brown",
        "season": "Winter",
        "occasion": "Casual"
    }
    create_resp = client.post("/api/v1/clothes", json=payload)
    item_id = create_resp.json()["id"]

    # Delete
    del_resp = client.delete(f"/api/v1/clothes/{item_id}")
    assert del_resp.status_code == status.HTTP_200_OK

    # Fetch should return 404 now
    get_resp = client.get(f"/api/v1/clothes/{item_id}")
    assert get_resp.status_code == status.HTTP_404_NOT_FOUND


def test_multi_user_isolation(client, db_session):
    payload = {
        "name": "User A Shirt",
        "image": "https://example.com/shirt.jpg",
        "category": "Topwear",
        "subcategory": "Shirt",
        "primary_color": "Red",
        "season": "Summer",
        "occasion": "Casual"
    }
    # Created with mocked User A
    create_resp = client.post("/api/v1/clothes", json=payload)
    item_id = create_resp.json()["id"]

    # Let's switch current user override to User B
    from app.auth.deps import get_current_user
    from app.main import app
    
    USER_B_ID = uuid.UUID("22222222-2222-2222-2222-222222222222")
    app.dependency_overrides[get_current_user] = lambda: USER_B_ID

    # Trying to fetch User A's item as User B should return 404
    get_resp = client.get(f"/api/v1/clothes/{item_id}")
    assert get_resp.status_code == status.HTTP_404_NOT_FOUND

    # Restoring override
    app.dependency_overrides.clear()
