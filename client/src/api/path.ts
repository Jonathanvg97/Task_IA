import { BASE_URL } from "@/utils/envConfig";

//AUTH ENDPOINTS
export const LOGIN_ENDPOINT = `${BASE_URL}/users/auth/login/`;
export const REFRESH_TOKEN_ENDPOINT = `${BASE_URL}/users/auth/refresh/`;

//TASKS ENDPOINTS
export const GET_TASKS_ENDPOINT = `${BASE_URL}/tasks/`;
export const CREATE_TASK_ENDPOINT = `${BASE_URL}/tasks/`;
export const UPDATE_TASK_ENDPOINT = `${BASE_URL}/tasks/`;
export const DONE_TASK_ENDPOINT = `${BASE_URL}/tasks/`;
export const DELETE_TASK_ENDPOINT = `${BASE_URL}/tasks/`;
export const SUGGEST_DESCRIPTION_ENDPOINT = `${BASE_URL}/tasks/chatbot/suggest-description/`;

//USERS ENDPOINTS
export const GET_USERS_ENDPOINT = `${BASE_URL}/users/`;
export const CREATE_USER_ENDPOINT = `${BASE_URL}/users/`;
export const UPDATE_USER_ENDPOINT = `${BASE_URL}/users/`;
export const DELETE_USER_ENDPOINT = `${BASE_URL}/users/`;