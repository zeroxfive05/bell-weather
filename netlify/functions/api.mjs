import {createApi,createWebHandler} from '../../api-core.mjs';

// COINGECKO_API_KEY must be set in Netlify's environment-variable UI with
// Functions scope. It is read only here, on the server, and is never sent
// to the browser or stored in this repository.
export default createWebHandler(
  createApi({key:process.env.COINGECKO_API_KEY||''})
);

export const config={
  path:'/api/*',
  method:['GET']
};
