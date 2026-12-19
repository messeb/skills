# Testing Patterns and Best Practices: Unit Testing

Reference for the `testing` skill. Read it when the task touches this topic; the rules that always apply and the checklist are in `SKILL.md`.

## Contents

- Unit Test Structure (AAA Pattern)
- Testing Domain Logic
- Mocking and Test Doubles

## Unit Test Structure (AAA Pattern)

```python
def test_order_calculates_total_correctly():
    # Arrange: Set up test data and dependencies
    order = Order(OrderId("123"), CustomerId("456"))
    item1 = OrderItem(ProductId("p1"), quantity=2, unit_price=Money(10, "USD"))
    item2 = OrderItem(ProductId("p2"), quantity=1, unit_price=Money(15, "USD"))

    # Act: Perform the operation
    order.add_item(item1)
    order.add_item(item2)

    # Assert: Verify the result
    assert order.total == Money(35, "USD")
```

## Testing Domain Logic

**Test entity behavior:**

```python
class TestOrder:
    def test_new_order_starts_in_pending_status(self):
        order = Order(OrderId("123"), CustomerId("456"))
        assert order.status == OrderStatus.PENDING

    def test_add_item_increases_total(self):
        order = Order(OrderId("123"), CustomerId("456"))
        initial_total = order.total

        order.add_item(OrderItem(ProductId("p1"), 2, Money(10, "USD")))

        assert order.total == initial_total.add(Money(20, "USD"))

    def test_cannot_add_item_to_placed_order(self):
        order = Order(OrderId("123"), CustomerId("456"))
        order.add_item(OrderItem(ProductId("p1"), 1, Money(10, "USD")))
        order.place()

        with pytest.raises(OrderNotModifiableError):
            order.add_item(OrderItem(ProductId("p2"), 1, Money(5, "USD")))

    def test_cannot_place_empty_order(self):
        order = Order(OrderId("123"), CustomerId("456"))

        with pytest.raises(InvalidOrderError):
            order.place()
```

**Test value objects:**

```python
class TestMoney:
    def test_money_addition(self):
        m1 = Money(Decimal("10.50"), "USD")
        m2 = Money(Decimal("5.25"), "USD")

        result = m1.add(m2)

        assert result == Money(Decimal("15.75"), "USD")

    def test_cannot_add_different_currencies(self):
        m1 = Money(Decimal("10"), "USD")
        m2 = Money(Decimal("10"), "EUR")

        with pytest.raises(CurrencyMismatchError):
            m1.add(m2)

    def test_money_is_immutable(self):
        m1 = Money(Decimal("10"), "USD")
        m2 = m1.add(Money(Decimal("5"), "USD"))

        assert m1 == Money(Decimal("10"), "USD")  # Original unchanged
        assert m2 == Money(Decimal("15"), "USD")
```

**Test domain services:**

```python
class TestTransferService:
    def test_transfer_moves_money_between_accounts(self):
        # Arrange
        from_account = Account(AccountId("1"), Money(100, "USD"))
        to_account = Account(AccountId("2"), Money(50, "USD"))
        account_repo = InMemoryAccountRepository()
        account_repo.save(from_account)
        account_repo.save(to_account)
        service = TransferService(account_repo)

        # Act
        service.transfer(
            from_account.id,
            to_account.id,
            Money(30, "USD")
        )

        # Assert
        updated_from = account_repo.find_by_id(from_account.id)
        updated_to = account_repo.find_by_id(to_account.id)
        assert updated_from.balance == Money(70, "USD")
        assert updated_to.balance == Money(80, "USD")

    def test_transfer_fails_with_insufficient_funds(self):
        from_account = Account(AccountId("1"), Money(20, "USD"))
        to_account = Account(AccountId("2"), Money(50, "USD"))
        account_repo = InMemoryAccountRepository()
        account_repo.save(from_account)
        account_repo.save(to_account)
        service = TransferService(account_repo)

        with pytest.raises(InsufficientFundsError):
            service.transfer(
                from_account.id,
                to_account.id,
                Money(30, "USD")
            )
```

## Mocking and Test Doubles

**Use test doubles to isolate dependencies:**

```python
from unittest.mock import Mock, MagicMock

class TestOrderService:
    def test_create_order_saves_to_repository(self):
        # Arrange
        order_repo = Mock(spec=OrderRepository)
        email_service = Mock(spec=EmailService)
        service = OrderService(order_repo, email_service)

        request = CreateOrderRequest(
            customer_id="cust-123",
            items=[{"product_id": "prod-1", "quantity": 2, "price": 10.0}]
        )

        # Act
        service.create_order(request)

        # Assert
        order_repo.save.assert_called_once()
        saved_order = order_repo.save.call_args[0][0]
        assert saved_order.customer_id == "cust-123"

    def test_create_order_sends_confirmation_email(self):
        order_repo = Mock(spec=OrderRepository)
        email_service = Mock(spec=EmailService)
        service = OrderService(order_repo, email_service)

        request = CreateOrderRequest(
            customer_id="cust-123",
            items=[{"product_id": "prod-1", "quantity": 1, "price": 10.0}]
        )

        service.create_order(request)

        email_service.send_order_confirmation.assert_called_once()
```

**In-memory implementations for integration tests:**

```python
class InMemoryOrderRepository(OrderRepository):
    """Test double that maintains orders in memory"""

    def __init__(self):
        self._orders: dict[str, Order] = {}

    def find_by_id(self, order_id: OrderId) -> Optional[Order]:
        return self._orders.get(order_id.value)

    def save(self, order: Order) -> None:
        self._orders[order.id.value] = order

    def delete(self, order_id: OrderId) -> None:
        self._orders.pop(order_id.value, None)

    def find_by_customer(self, customer_id: CustomerId) -> list[Order]:
        return [
            order for order in self._orders.values()
            if order.customer_id == customer_id
        ]
```
