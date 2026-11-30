import { MenuItem, Order } from '../../domain/entities/Food';
import { OrderStatus } from '../../domain/enums';

export interface IMenuRepository {
  getAllItems(): MenuItem[];
  getItemById(id: string): MenuItem | undefined;
  saveItem(item: MenuItem): void;
  deleteItem(id: string): void;
  decrementStock(id: string, quantity: number): void;
}

export interface IOrderRepository {
  getAllOrders(): Order[];
  getOrderById(id: string): Order | undefined;
  saveOrder(order: Order): void;
  updateOrderStatus(id: string, status: OrderStatus): Order | undefined;
}
