import { z } from 'zod';
export const RegisterInputSchema=z.object({name:z.string().trim().min(2).max(80),email:z.string().trim().email().max(254).transform(v=>v.toLowerCase()),password:z.string().min(12).max(128)});
export const LoginInputSchema=z.object({email:z.string().trim().email().max(254).transform(v=>v.toLowerCase()),password:z.string().min(1).max(128)});
export const DeviceInputSchema=z.object({deviceId:z.string().uuid(),name:z.string().trim().min(1).max(80),platform:z.enum(['android','web'])});
export type RegisterInput=z.infer<typeof RegisterInputSchema>; export type LoginInput=z.infer<typeof LoginInputSchema>; export type DeviceInput=z.infer<typeof DeviceInputSchema>;
