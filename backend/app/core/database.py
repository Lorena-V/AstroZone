import os
from urllib.parse import quote_plus

from pymongo import AsyncMongoClient


def get_mongo_client() -> AsyncMongoClient:
    uri = os.getenv("MONGODB_URI")
    if not uri:
        username = quote_plus(os.getenv("MONGO_USERNAME", "astrozone"))
        password = quote_plus(os.getenv("MONGO_PASSWORD", ""))
        host = os.getenv("MONGO_HOST", "localhost")
        port = os.getenv("MONGO_PORT", "27017")
        uri = (
            f"mongodb://{username}:{password}@{host}:{port}/"
            f"?authSource={quote_plus(os.getenv('MONGO_AUTH_SOURCE', os.getenv('MONGO_DATABASE', 'astrozone')))}"
        )

    return AsyncMongoClient(uri, serverSelectionTimeoutMS=5000)
