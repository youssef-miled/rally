import { MenuItem, Order, OrderItem } from '../../domain/entities/Food';
import { Player } from '../../domain/entities/User';
import { NotificationType, OrderStatus } from '../../domain/enums';
import {
  IMenuRepository,
  IOrderRepository,
} from '../../repositories/interfaces/IFoodRepository';
import { NotificationManager } from '../notifications/NotificationManager';

export interface CartEntry {
  item: MenuItem;
  quantity: number;
}

export class FoodOrderService {
  constructor(
    private readonly menuRepo: IMenuRepository,
    private readonly orderRepo: IOrderRepository,
    private readonly notifications: NotificationManager,
  ) {}

  public getMenu(): MenuItem[] {
    return this.menuRepo.getAllItems();
  }

  public getAllOrders(): Order[] {
    return this.orderRepo.getAllOrders();
  }

  public placeOrder(params: {
    player: Player;
    cart: CartEntry[];
    pickupTime: string;
    pickupLocation: string;
    linkedBookingRef?: string;
    notes?: string;
  }): Order {
    if (params.cart.length === 0) {
      throw new Error('Your cart is empty.');
    }

    const orderItems = params.cart.map(
      (entry) =>
        new OrderItem({
          menuItemId: entry.item.id,
          name: entry.item.name,
          unitPriceTnd: entry.item.priceTnd,
          quantity: entry.quantity,
        }),
    );

    const subtotalTnd = orderItems.reduce(
      (sum, item) => sum + item.getLineTotal(),
      0,
    );
    const maxPrep = Math.max(...params.cart.map((c) => c.item.prepMinutes), 4);
    const orderNumber = `FUEL-${Math.floor(800 + Math.random() * 199)}`;

    const order = new Order({
      id: `ord-${Date.now()}`,
      orderNumber,
      playerId: params.player.id,
      playerName: params.player.name,
      items: orderItems,
      subtotalTnd,
      totalTnd: subtotalTnd,
      status: OrderStatus.PLACED,
      estimatedPrepMinutes: maxPrep + 2,
      pickupTime: params.pickupTime,
      pickupLocation: params.pickupLocation,
      linkedBookingRef: params.linkedBookingRef || undefined,
      notes: params.notes || undefined,
      createdAt: new Date().toISOString(),
    });

    this.orderRepo.saveOrder(order);
    params.cart.forEach((entry) => {
      this.menuRepo.decrementStock(entry.item.id, entry.quantity);
    });

    this.notifications.emit(
      NotificationType.SYSTEM,
      'Pre-Order Placed',
      `Order ${order.orderNumber} (${order.totalTnd} TND) scheduled for pickup at ${order.pickupTime}.`,
      '/food',
    );

    return order;
  }

  public advanceOrderStatus(orderId: string): Order | undefined {
    const order = this.orderRepo.getOrderById(orderId);
    if (!order) return undefined;
    const nextStatus = order.advanceStatus();
    const updated = this.orderRepo.updateOrderStatus(orderId, nextStatus);

    if (updated && nextStatus === OrderStatus.READY) {
      this.notifications.emit(
        NotificationType.ORDER_READY,
        'Fuel Order Ready for Pickup',
        `Order ${updated.orderNumber} is ready at ${updated.pickupLocation}.`,
        '/food',
      );
    }

    return updated;
  }

  public setOrderStatus(orderId: string, status: OrderStatus): Order | undefined {
    const updated = this.orderRepo.updateOrderStatus(orderId, status);
    if (updated && status === OrderStatus.READY) {
      this.notifications.emit(
        NotificationType.ORDER_READY,
        'Fuel Order Ready for Pickup',
        `Order ${updated.orderNumber} is ready at ${updated.pickupLocation}.`,
        '/food',
      );
    }
    return updated;
  }

  public saveMenuItem(item: MenuItem): void {
    this.menuRepo.saveItem(item);
  }

  public deleteMenuItem(id: string): void {
    this.menuRepo.deleteItem(id);
  }
}
