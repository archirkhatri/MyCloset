import json
from sqlalchemy.types import TypeDecorator, TEXT
from sqlalchemy.dialects.postgresql import ARRAY as PG_ARRAY

class SafeFloatARRAY(TypeDecorator):
    """
    SQLAlchemy custom type that compiles to a native PostgreSQL ARRAY(Float) in production
    and serializes to a JSON string in a TEXT field on SQLite (useful for running tests locally).
    """
    impl = TEXT
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            from sqlalchemy import Float
            return dialect.type_descriptor(PG_ARRAY(Float))
        else:
            return dialect.type_descriptor(TEXT())

    def process_bind_param(self, value, dialect):
        if value is None:
            return None
        if dialect.name == "postgresql":
            return value
        return json.dumps(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return None
        if dialect.name == "postgresql":
            return value
        try:
            return json.loads(value)
        except (json.JSONDecodeError, TypeError):
            return []
