import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
/**
 * Marks endpoint as public, which skips applying auth guard.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
