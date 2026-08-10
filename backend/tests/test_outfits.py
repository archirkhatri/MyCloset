import uuid
from fastapi import status

def test_outfit_operations_and_duplicate(client):
    # 1. Create underlying clothes for the outfit
    top_payload = {
        "name": "Summer Polo",
        "image": "https://example.com/polo.jpg",
        "category": "Topwear",
        "subcategory": "Polo",
        "primary_color": "Blue",
        "season": "Summer",
        "occasion": "Casual"
    }
    bottom_payload = {
        "name": "Khaki Cargo Shorts",
        "image": "https://example.com/cargo.jpg",
        "category": "Bottomwear",
        "subcategory": "Cargo",
        "primary_color": "Beige",
        "season": "Summer",
        "occasion": "Casual"
    }
    footwear_payload = {
        "name": "White Sneakers",
        "image": "https://example.com/sneakers.jpg",
        "category": "Footwear",
        "subcategory": "Sneakers",
        "primary_color": "White",
        "season": "Summer",
        "occasion": "Casual"
    }

    t_resp = client.post("/api/v1/clothes", json=top_payload)
    b_resp = client.post("/api/v1/clothes", json=bottom_payload)
    f_resp = client.post("/api/v1/clothes", json=footwear_payload)
    
    top_id = t_resp.json()["id"]
    bottom_id = b_resp.json()["id"]
    footwear_id = f_resp.json()["id"]

    # 2. Build Outfit
    outfit_payload = {
        "name": "Casual Summer Outfit",
        "occasion": "Casual",
        "notes": "Perfect for a sunny beach day",
        "favorite": True,
        "item_ids": [top_id, bottom_id, footwear_id]
    }
    
    outfit_resp = client.post("/api/v1/outfits", json=outfit_payload)
    assert outfit_resp.status_code == status.HTTP_201_CREATED
    outfit_data = outfit_resp.json()
    assert outfit_data["name"] == "Casual Summer Outfit"
    assert len(outfit_data["items"]) == 3
    outfit_id = outfit_data["id"]

    # 3. Duplicate Outfit
    dup_resp = client.post(f"/api/v1/outfits/{outfit_id}/duplicate")
    assert dup_resp.status_code == status.HTTP_201_CREATED
    dup_data = dup_resp.json()
    assert dup_data["name"] == "Casual Summer Outfit (Copy)"
    assert len(dup_data["items"]) == 3
    assert dup_data["id"] != outfit_id

    # 4. Fetch dashboard stats to verify totals
    stats_resp = client.get("/api/v1/dashboard/stats")
    assert stats_resp.status_code == status.HTTP_200_OK
    stats_data = stats_resp.json()
    assert stats_data["total_clothes"] == 3
    assert stats_data["total_outfits"] == 2 # original + copy
    assert stats_data["favorite_outfits_count"] == 2 # duplicate clones favorite value too
    assert len(stats_data["recent_uploads"]) == 3

    # 5. Delete outfit
    del_resp = client.delete(f"/api/v1/outfits/{outfit_id}")
    assert del_resp.status_code == status.HTTP_200_OK

    # Original outfit should be deleted (404)
    get_resp = client.get(f"/api/v1/outfits/{outfit_id}")
    assert get_resp.status_code == status.HTTP_404_NOT_FOUND

    # Underlying clothes must remain intact
    clothes_check = client.get(f"/api/v1/clothes/{top_id}")
    assert clothes_check.status_code == status.HTTP_200_OK
