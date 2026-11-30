import { FoodCategory, OrderStatus } from '../enums';
import { IEntity } from '../interfaces';

export class MenuItem implements IEntity {
  public readonly id: string;
  public name: string;
  public description: string;
  public priceTnd: number;
  public category: FoodCategory;
  public prepMinutes: number;
  public calories: number;
  public stock: number;
  public imageUrl?: string;
  public accentTag: string;

  constructor(props: {
    id: string;
    name: string;
    description: string;
    priceTnd: number;
    category: FoodCategory;
    prepMinutes: number;
    calories: number;
    stock: number;
    imageUrl?: string;
    accentTag: string;
  }) {
    this.id = props.id;
    this.name = props.name;
    this.description = props.description;
    this.priceTnd = props.priceTnd;
    this.category = props.category;
    this.prepMinutes = props.prepMinutes;
    this.calories = props.calories;
    this.stock = props.stock;
    this.imageUrl = props.imageUrl;
    this.accentTag = props.accentTag;
  }
}

export class OrderItem {
  public readonly menuItemId: string;
  public readonly name: string;
  public readonly unitPriceTnd: number;
  public quantity: number;

  constructor(props: {
    menuItemId: string;
    name: string;
    unitPriceTnd: number;
    quantity: number;
  }) {
    this.menuItemId = props.menuItemId;
    this.name = props.name;
    this.unitPriceTnd = props.unitPriceTnd;
    this.quantity = props.quantity;
  }

  public getLineTotal(): number {
    return Math.round(this.unitPriceTnd * this.quantity * 100) / 100;
  }
}

export class Order implements IEntity {
  public readonly id: string;
  public readonly orderNumber: string;
  public readonly playerId: string;
  public readonly playerName: string;
  public readonly items: OrderItem[];
  public readonly subtotalTnd: number;
  public readonly totalTnd: number;
  public status: OrderStatus;
  public readonly estimatedPrepMinutes: number;
  public readonly pickupTime: string;
  public readonly pickupLocation: string;
  public readonly linkedBookingRef?: string;
  public readonly notes?: string;
  public readonly createdAt: string;

  constructor(props: {
    id: string;
    orderNumber: string;
    playerId: string;
    playerName: string;
    items: OrderItem[];
    subtotalTnd: number;
    totalTnd: number;
    status: OrderStatus;
    estimatedPrepMinutes: number;
    pickupTime: string;
    pickupLocation: string;
    linkedBookingRef?: string;
    notes?: string;
    createdAt: string;
  }) {
    this.id = props.id;
    this.orderNumber = props.orderNumber;
    this.playerId = props.playerId;
    this.playerName = props.playerName;
    this.items = props.items;
    this.subtotalTnd = props.subtotalTnd;
    this.totalTnd = props.totalTnd;
    this.status = props.status;
    this.estimatedPrepMinutes = props.estimatedPrepMinutes;
    this.pickupTime = props.pickupTime;
    this.pickupLocation = props.pickupLocation;
    this.linkedBookingRef = props.linkedBookingRef;
    this.notes = props.notes;
    this.createdAt = props.createdAt;
  }

  public advanceStatus(): OrderStatus {
    const flow = [
      OrderStatus.PLACED,
      OrderStatus.PREPARING,
      OrderStatus.READY,
      OrderStatus.COMPLETED,
    ];
    const currentIndex = flow.indexOf(this.status);
    if (currentIndex >= 0 && currentIndex < flow.length - 1) {
      this.status = flow[currentIndex + 1];
    }
    return this.status;
  }
}
