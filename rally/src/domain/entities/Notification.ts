import { NotificationType } from '../enums';
import { IDomainNotification } from '../interfaces';

export class Notification implements IDomainNotification {
  public readonly id: string;
  public readonly type: NotificationType;
  public readonly title: string;
  public readonly message: string;
  public readonly timestamp: string;
  public read: boolean;
  public readonly actionRoute?: string;

  constructor(props: IDomainNotification) {
    this.id = props.id;
    this.type = props.type;
    this.title = props.title;
    this.message = props.message;
    this.timestamp = props.timestamp;
    this.read = props.read;
    this.actionRoute = props.actionRoute;
  }
}
