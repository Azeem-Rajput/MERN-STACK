import {regex, z} from 'zod'

export const usernameValidation=z
.string()
.min(2,"Username contains atleast two characters")
.max(20,"Username contains no more than twenty characters")
.regex(/^[a-zA-Z0-9_]+$/,"Username must not contain special character")

export const signUpSchema=z.object({
    username:usernameValidation,
    email:z.string().email({message: 'Invalid email address'}),
    password:z.string().min(6,{message: 'password contains atleast six characters'})
})