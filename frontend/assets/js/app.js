import { pageInit } from './router.js';

// Read key from the <body data-page="...">
const key = document.body?.dataset?.page;

// Call the page's init
pageInit?.(key);
