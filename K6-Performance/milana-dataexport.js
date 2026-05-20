import http from 'k6/http';
import { check } from 'k6';
import { loadAuthTokens, buildDefaultHeaders, assertTokens } from './auth.js';

// Run with 2 virtual users for a short, steady load
export const options = {
    vus: 2,
    duration: '30s',
};

const credentials = {
    //Milana Data Export API Credentials
        clientId: 'AF2E2A2E-564D-4798-8460-0E81F8BD76B1',
        clientSecret: 'Yyc/PpcfqiTYSKWDTUj4O4DA5BvGSqgN'
};

const url = {
    MilanaDataExport_baseURL: 'https://api.qa.stridyn.aderant.com/milana-dataexport-api/api/',
    AutoDocket_baseURL: 'https://api.qa.stridyn.aderant.com/milana-autodocket-readapi/api/'
}
const endpoints = {
    MilanaDataExport_Judge: 'Cases/Judge',
    AutoDocket_Accounts: 'Account/autodocket-accounts?isDeleted=false'
};

// Init stage: load tokens and prepare headers once
const __tokens = loadAuthTokens();
assertTokens(__tokens);
const __defaultHeaders = buildDefaultHeaders(__tokens);

export default function () {
    const payload = JSON.stringify([
        "16702778-7178-40C4-AEEC-79B9C93BF186"
    ]);
    // Build request-specific headers to avoid leaking ClientId/ClientSecret to other endpoints
        const milanaHeaders = {
            // Milana Data Export should receive only ClientId/ClientSecret
            'Content-Type': 'application/json',
            'ClientId': credentials.clientId,
            'ClientSecret': credentials.clientSecret,
        };
    const autodocketHeaders = { ...__defaultHeaders };

    // Make Milana Data Export API request (requires ClientId/ClientSecret)
    let res = http.post(
        `${url.MilanaDataExport_baseURL}${endpoints.MilanaDataExport_Judge}`,
        payload,
        { headers: milanaHeaders }
    );
    console.log(`Milana Data Export Response status: ${res.status}`);

    // Make AutoDocket Accounts API request (auth headers only)
    res = http.get(
        `${url.AutoDocket_baseURL}${endpoints.AutoDocket_Accounts}`,
        { headers: autodocketHeaders }
    );
    console.log(`AutoDocket Accounts Response status: ${res.status}`);
    
    check(res, {
        'is status 200': (r) => r.status === 200,
        'is response body present': (r) => r.body.length > 0,
    });

}
