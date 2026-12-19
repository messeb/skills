---
description: Testing patterns for backend development — unit tests with AAA structure, integration tests, test organization, mocking, and coverage. Use when writing or reviewing backend tests or judging a test suite.
---

# Testing Patterns and Best Practices

## Testing Philosophy

### Testing Pyramid

```text
        /\
       /  \  E2E Tests (Few)
      /____\
     /      \
    / Integ. \ Integration Tests (Some)
   /__________\
  /            \
 /  Unit Tests  \ Unit Tests (Many)
/________________\
```

**Unit Tests (70-80%)**: Fast, isolated, test business logic
**Integration Tests (15-25%)**: Test components working together
**E2E Tests (5-10%)**: Test complete user workflows

### Test Characteristics (F.I.R.S.T.)

- **Fast**: Tests should run quickly
- **Independent**: Tests should not depend on each other
- **Repeatable**: Same result every time
- **Self-validating**: Pass or fail, no manual verification
- **Timely**: Written alongside or before the code

## Unit Testing

Full rules and examples: [`references/unit-testing.md`](references/unit-testing.md). Read it when the task touches this area.

Covers: Unit Test Structure (AAA Pattern); Testing Domain Logic; Mocking and Test Doubles.

## Integration Testing

Full rules and examples: [`references/integration-testing.md`](references/integration-testing.md). Read it when the task touches this area.

Covers: Testing API Endpoints; Testing Authentication; Testing Repository Implementations.

## Test Organization

### Directory Structure

```text
tests/
├── unit/
│   ├── domain/
│   │   ├── test_order.py
│   │   ├── test_money.py
│   │   └── test_order_service.py
│   └── application/
│       └── test_create_order_use_case.py
├── integration/
│   ├── test_order_api.py
│   ├── test_order_repository.py
│   └── test_authentication.py
├── e2e/
│   └── test_order_workflow.py
└── fixtures/
    ├── __init__.py
    └── database.py
```

### Shared Fixtures

**Create reusable test fixtures:**

```python
# tests/fixtures/database.py
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

@pytest.fixture(scope="function")
def db_session():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    session = Session()
    yield session
    session.close()

# tests/fixtures/__init__.py
from .database import db_session

# Make available to all tests
pytest_plugins = ["tests.fixtures"]
```

**Domain object builders:**

```python
# tests/builders.py
class OrderBuilder:
    def __init__(self):
        self._order_id = OrderId("default-id")
        self._customer_id = CustomerId("default-customer")
        self._items = []

    def with_id(self, order_id: OrderId):
        self._order_id = order_id
        return self

    def with_customer(self, customer_id: CustomerId):
        self._customer_id = customer_id
        return self

    def with_item(self, product_id: ProductId, quantity: int, price: Money):
        self._items.append((product_id, quantity, price))
        return self

    def build(self) -> Order:
        order = Order(self._order_id, self._customer_id)
        for product_id, quantity, price in self._items:
            order.add_item(OrderItem(product_id, quantity, price))
        return order

# Usage in tests
def test_order_total():
    order = (
        OrderBuilder()
        .with_id(OrderId("123"))
        .with_item(ProductId("p1"), 2, Money(10, "USD"))
        .with_item(ProductId("p2"), 1, Money(15, "USD"))
        .build()
    )
    assert order.total == Money(35, "USD")
```

## Test Coverage

```bash
# Run tests with coverage
pytest --cov=src --cov-report=html

# Aim for 80%+ overall coverage
# 100% for domain logic
# 70-90% for application layer
# 60-80% for infrastructure layer
```

## Common Testing Patterns

### Parametrized Tests

```python
@pytest.mark.parametrize("quantity,unit_price,expected_total", [
    (1, 10, 10),
    (2, 10, 20),
    (3, 15, 45),
    (0, 10, 0),  # Edge case
])
def test_order_item_subtotal(quantity, unit_price, expected_total):
    item = OrderItem(
        ProductId("p1"),
        quantity,
        Money(unit_price, "USD")
    )
    assert item.subtotal() == Money(expected_total, "USD")
```

### Test Data Factories

```python
# Use factory_boy or similar
import factory

class OrderFactory(factory.Factory):
    class Meta:
        model = Order

    id = factory.LazyFunction(lambda: OrderId(str(uuid.uuid4())))
    customer_id = factory.LazyFunction(lambda: CustomerId(str(uuid.uuid4())))
    status = OrderStatus.PENDING

# Usage
order = OrderFactory()
placed_order = OrderFactory(status=OrderStatus.PLACED)
```

## Audit Checklist

When reviewing a test suite for quality issues:

1. **Test names describe code, not behaviour** — `test_calculate` or `test_save` instead of `test_order_total_includes_all_items`; the name should read as a specification
2. **Only happy path covered** — error handling, validation failures, and boundary conditions have no corresponding tests
3. **Tests share mutable state** — class-level fields mutated across test methods, or tests that pass only when run in a specific order
4. **Non-deterministic tests** — `datetime.now()` without mocking, random data without seeds, or real network calls; these produce flaky results
5. **Over-mocking** — every collaborator is a Mock; the test verifies interactions with test doubles but never exercises real behaviour
6. **Domain logic only reachable through integration tests** — business rules require standing up the full HTTP stack to test; they should be unit-testable in isolation
7. **No AAA structure** — arrange, act, and assert are interleaved, making it hard to see what is being tested and why it passes or fails
8. **Fixture or setup code duplicated across test methods** — copy-pasted `Order(...)` or database setup that belongs in a shared fixture or builder
