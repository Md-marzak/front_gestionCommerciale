import axios from 'axios';

const instance = axios.create({
  baseURL: 'http://localhost:3000', // ton backend NestJS
  withCredentials: true, // IMPORTANT pour les sessions/cookies
});

export default instance;
