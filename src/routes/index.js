import express from 'express';
import userRoutes from './users.js';    
import loginRoutes from './login.js';
import avatarRoutes from "./avatar.js";


const router = express.Router();

router.use("/api/users", avatarRoutes); 
router.use('/api/users', userRoutes); 
router.use('/', loginRoutes);       

export { router };
export default router;
