import express from 'express'
import {shortenPostRequestBodySchema} from '../validation/request.validation.js'
import db from '../db/index.js'
import  {urlsTable}  from '../models/index.js'
import {nanoid} from 'nanoid'
import {ensureAuthenticated} from '../middlewares/auth.middleware.js'
import { eq ,and} from 'drizzle-orm'
const router = express.Router()

router.post('/shorten' ,ensureAuthenticated, async(req,res)=>{
    const userID = req.user?.id 

    if(!userID) return res.status(401).json({error:'you must be login in to access this resource'})

    const validationResult = await shortenPostRequestBodySchema.safeParseAsync(req.body)

    if(!validationResult.success){
        return res.status(400).json({error: validationResult.error.format() })
    }

    const {url,code} = validationResult.data;
    
    const shortcode= code ?? nanoid(6)
    const [result] = await db.insert(urlsTable).values({
        shortcode,         
        targetURL: url,     
        userId: req.user.id
    }).returning({
        id: urlsTable.id,
        shortcode: urlsTable.shortcode,
        targetURL: urlsTable.targetURL,
    });
    return res.status(201).json({id: result.id ,shortcode: result.shortcode,targetURL: result.targetURL})
})

router.get('/codes',ensureAuthenticated,async function(req,res){
    const codes = await db
        .select()
        .from(urlsTable)
        .where(eq(urlsTable.userId,req.user.id))

    return res.json({codes});

})

router.delete('/:id',ensureAuthenticated,async function(req,res){
    const id = req.params.id;
    const result = await db.delete(urlsTable)
    .where(and(eq(urlsTable.id,id),eq(urlsTable.userId,req.user.id))); 

    return res.status(200).json({deleted: true})
})

router.get('/:shortCode' ,async function(req,res){ //this type route dynamic at last written
    const code = req.params.shortCode;
    const [result] = await db.select({
        targetURL: urlsTable.targetURL,
    })
    .from(urlsTable)
    .where(eq(urlsTable.shortcode,code));

    if(!result){
        return res.status(404).json({error:'invalid url'});
    }
    return res.redirect(result.targetURL);
})
export default router;

