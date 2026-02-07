import jwt from "jsonwebtoken"

function generateAccessToken(id,role,email,fullname){
   return jwt.sign({
     id,
     role,
     email,
     fullname
   },process.env.Access_secret,{expiresIn : '15m'})
}

function generateRefreshToken(id,role){
   return jwt.sign({
    id,
    role
   },process.env.Refresh_secret,{expiresIn : '3d'})
}

export {generateAccessToken,generateRefreshToken};