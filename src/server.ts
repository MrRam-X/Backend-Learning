import dotenv from 'dotenv';

dotenv.config();

const PORT = Number(process.env.PORT);

console.log(`Environment setup is done with PORT: ${PORT}`);