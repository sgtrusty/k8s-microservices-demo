import { Column, Entity, ObjectId, ObjectIdColumn } from 'typeorm';

import { type IEntityUser } from '../interfaces/user.interface';

@Entity('users')
export class EntityUser implements IEntityUser {
  @ObjectIdColumn()
  _id: ObjectId;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  firstName: string;

  @Column({ nullable: true })
  lastName: string;

  @Column({ nullable: true })
  avatarUrl: string;

  @Column({ nullable: true, select: false })
  googleId: string;

  get id(): string {
    return this._id?.toString();
  }

  toJSON(): IEntityUser {
    return {
      googleId: this.googleId,
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      avatarUrl: this.avatarUrl,
    };
  }
}
