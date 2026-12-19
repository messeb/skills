# Testing Patterns and Best Practices: Integration Testing

Reference for the `testing` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- Testing API Endpoints
- Testing Authentication
- Testing Repository Implementations

## Testing API Endpoints

**Setup test client and database:**

```python
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

@pytest.fixture
def db_session():
    """Create a clean database for each test"""
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    session = Session()

    yield session

    session.close()

@pytest.fixture
def client(db_session):
    """Create test client with test database"""
    app.dependency_overrides[get_db] = lambda: db_session
    return TestClient(app)
```

**Test endpoint behavior:**

```python
class TestOrderEndpoints:
    def test_create_order_returns_201(self, client, db_session):
        # Arrange
        request_data = {
            "customer_id": "cust-123",
            "items": [
                {
                    "product_id": "prod-1",
                    "quantity": 2,
                    "unit_price": 10.00
                }
            ]
        }

        # Act
        response = client.post("/api/orders", json=request_data)

        # Assert
        assert response.status_code == 201
        data = response.json()
        assert data["customer_id"] == "cust-123"
        assert data["total"]["amount"] == 20.00
        assert "id" in data

    def test_create_order_persists_to_database(self, client, db_session):
        request_data = {
            "customer_id": "cust-123",
            "items": [
                {"product_id": "prod-1", "quantity": 2, "unit_price": 10.00}
            ]
        }

        response = client.post("/api/orders", json=request_data)
        order_id = response.json()["id"]

        # Verify in database
        order = db_session.query(OrderTable).filter_by(id=order_id).first()
        assert order is not None
        assert order.customer_id == "cust-123"
        assert len(order.items) == 1

    def test_create_order_validates_input(self, client):
        # Missing customer_id
        response = client.post("/api/orders", json={
            "items": [{"product_id": "prod-1", "quantity": 1, "unit_price": 10}]
        })
        assert response.status_code == 400
        assert "customer_id" in response.json()["error"]["message"].lower()

        # Empty items
        response = client.post("/api/orders", json={
            "customer_id": "cust-123",
            "items": []
        })
        assert response.status_code == 400
        assert "items" in response.json()["error"]["message"].lower()

    def test_get_order_returns_404_when_not_found(self, client):
        response = client.get("/api/orders/nonexistent")
        assert response.status_code == 404

    def test_get_order_returns_order_details(self, client, db_session):
        # Create order first
        create_response = client.post("/api/orders", json={
            "customer_id": "cust-123",
            "items": [{"product_id": "prod-1", "quantity": 2, "unit_price": 10}]
        })
        order_id = create_response.json()["id"]

        # Get order
        response = client.get(f"/api/orders/{order_id}")

        assert response.status_code == 200
        data = response.json()
        assert data["id"] == order_id
        assert data["customer_id"] == "cust-123"
        assert len(data["items"]) == 1
```

## Testing Authentication

```python
class TestAuthentication:
    def test_protected_endpoint_requires_authentication(self, client):
        response = client.get("/api/orders/123")
        assert response.status_code == 401

    def test_protected_endpoint_with_valid_token(self, client, auth_token):
        headers = {"Authorization": f"Bearer {auth_token}"}
        response = client.get("/api/orders/123", headers=headers)
        assert response.status_code in [200, 404]  # Authenticated, not 401

    def test_cannot_access_other_users_orders(self, client, auth_token):
        # Create order for user 1
        order_response = client.post(
            "/api/orders",
            json={"customer_id": "user-1", "items": [...]},
            headers={"Authorization": f"Bearer {auth_token('user-1')}"}
        )
        order_id = order_response.json()["id"]

        # Try to access as user 2
        response = client.get(
            f"/api/orders/{order_id}",
            headers={"Authorization": f"Bearer {auth_token('user-2')}"}
        )
        assert response.status_code == 403
```

## Testing Repository Implementations

```python
class TestPostgresOrderRepository:
    def test_save_and_find_by_id(self, db_session):
        # Arrange
        repo = PostgresOrderRepository(db_session)
        order = Order(OrderId("123"), CustomerId("456"))
        order.add_item(OrderItem(ProductId("p1"), 2, Money(10, "USD")))

        # Act
        repo.save(order)
        found_order = repo.find_by_id(OrderId("123"))

        # Assert
        assert found_order is not None
        assert found_order.id == OrderId("123")
        assert found_order.customer_id == CustomerId("456")
        assert len(found_order.items) == 1

    def test_find_by_customer(self, db_session):
        repo = PostgresOrderRepository(db_session)

        # Create orders for different customers
        order1 = Order(OrderId("1"), CustomerId("cust-1"))
        order2 = Order(OrderId("2"), CustomerId("cust-1"))
        order3 = Order(OrderId("3"), CustomerId("cust-2"))

        repo.save(order1)
        repo.save(order2)
        repo.save(order3)

        # Find orders for customer 1
        orders = repo.find_by_customer(CustomerId("cust-1"))

        assert len(orders) == 2
        assert all(o.customer_id == CustomerId("cust-1") for o in orders)

    def test_delete_removes_order(self, db_session):
        repo = PostgresOrderRepository(db_session)
        order = Order(OrderId("123"), CustomerId("456"))
        repo.save(order)

        repo.delete(OrderId("123"))

        found_order = repo.find_by_id(OrderId("123"))
        assert found_order is None
```
