import { Hono } from "hono";
import { PrismaClient } from '@prisma/client/edge'
import { withAccelerate } from '@prisma/extension-accelerate'
import { decode, jwt, sign, verify } from 'hono/jwt';
import { auth } from "hono/utils/basic-auth";

export const blogRouter=new Hono<{
  Bindings: {
    DATABASE_URL: string
    JWT_SECRET: string
  },
  Variables:{
    userId:string;
  }
}>();

blogRouter.use('/*',async (c,next)=>{
  const authHeader=c.req.header('authorization')||"";
  const decoded = verify(authHeader, c.env.JWT_SECRET) as unknown;
  if (typeof decoded === 'object' && decoded && 'id' in decoded) {
  const userId = String((decoded as any).id);
  c.set('userId', userId);
  await next();
  }else{
    c.status(411);
    return c.json({
      msg:"Unauthorized"
    })
  }
})

blogRouter.post('/',async(c)=>{
  const body=await c.req.json();
  const userId=c.get("userId");
  const prisma=new PrismaClient({
    datasourceUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate());

  const blog=await prisma.blog.create({
    data:{
      title:body.title,
      content:body.content,
      authorId: userId
    }
  })

  return c.json({
    id:blog.id,
  })
})

blogRouter.put('/',async(c)=>{
  const body=await c.req.json();
  const prisma=new PrismaClient({
    datasourceUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate());

  const blog=await prisma.blog.create({
    where:{
      id:body.id
    },
    data:{
      title:body.title,
      content:body.content,
    }
  })

  return c.json({
    id:blog.id,
  })
})

blogRouter.get('/:id',async(c)=>{
 const id=c.req.param('id');
  const prisma=new PrismaClient({
    datasourceUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate());

  try{
    const blog=await prisma.blog.findFirst({
    where:{
      id:id
    }
  })
  return c.json({blog})
}catch(err){
  c.status(411);
  return c.json({
    msg:"Error fetching blog"
  })
}
})

//pagination try to implement later
blogRouter.get('/bulk',async(c)=>{
  const body=await c.req.json();
  const prisma=new PrismaClient({
    datasourceUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate());

  const blogs=await prisma.blog.findMany();
  return c.json({blogs})
})
