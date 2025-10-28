import { Hono } from "hono";
import { PrismaClient } from '@prisma/client/edge'
import { withAccelerate } from '@prisma/extension-accelerate'
import { decode, jwt, sign, verify } from 'hono/jwt';

export const userRouter=new Hono <{
  Bindings: {
    DATABASE_URL: string
    JWT_SECRET: string
  }
}>();

userRouter.post('/signup',async(c) => {
  const prisma = new PrismaClient({
    datasourceUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate());
  const body=await c.req.json();
  try{
      const user=await prisma.user.create({
      data:{
        email:body.email,
        password:body.password
     }});
     const token= await sign({id:user.id},c.env.JWT_SECRET)
     return c.json({
    jwt:token
   });
}catch(err){
  c.status(411);
  return c.text('Unable to create user try changing email');
}
})

userRouter.post('/sigin',async (c) => {
  const prisma=new PrismaClient({
    datasourceUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate());
  const body=await c.req.json();
  try{
    const user=await prisma.user.findUnique({
      where:{
        email:body.email,
      }
    })
    const jwt= await sign({id:user.id},c.env.JWT_SECRET)
    return c.json({jwt});
  }catch(err){
    c.status(411);
    return c.text('Error signing in user');
  }
})