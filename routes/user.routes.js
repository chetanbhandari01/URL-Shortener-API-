import express from 'express'
import {usersTable} from '../models/index.js'
import db from '../db/index.js' 
import { signupPostRequestBodySchema,loginPostRequestBodySchema } from '../validation/request.validation.js'
import { hashPasswordWithSalt  } from '../utils/hash.js'
import { getUserByEmail } from '../services/user.service.js'
import { configDotenv } from 'dotenv'
import {createUserToken} from '../utils/token.js'

const router = express.Router();

router.post('/signup',async(req,res)=>{
    const validationResult = await signupPostRequestBodySchema.safeParseAsync(req.body);

    if(!validationResult.success){
        return res.status(400).json({error: validationResult.error.format() })
    }

    const {firstname,lastname,email,password} = validationResult.data;

    const existinguser = await getUserByEmail(email);

    if(existinguser){
        return res.status(400).json({error:`already ${email} email is register `})
    }
    
    const {salt ,hashedPassword} =  hashPasswordWithSalt(password);

    const [user] = await db.insert(usersTable).values({
        firstname,
        lastname,
        email,
        password: hashedPassword,
        salt,
    }).returning({ id: usersTable.id});

    return res.status(201).json({data:{userId: user.id}});

})

router.post('/login',async(req,res)=>{
    const validationResult = await loginPostRequestBodySchema.safeParseAsync(req.body);

    if(!validationResult.success){
        return res.status(400).json({error: validationResult.error.format()})
    }

    const {email,password} = validationResult.data;
    const user = await getUserByEmail(email);

    if(!user){
        return res.status(404).json({error:`user with email ${email} does not exists`})
    }

    const {hashedPassword} = hashPasswordWithSalt(password, user.salt)

    if(user.password !== hashedPassword){
        return res.status(400).json({error:`invalid password`});
    }

    const token= await createUserToken({id: user.id });

    return res.json({token})
})

export default router;