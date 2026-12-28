jest.mock('./db', () => ({ query: jest.fn(), connect: jest.fn() }));

// Puerto libre: sample.test.js también levanta el server, en otro worker.
process.env.PORT = '0';

const request = require('supertest');
const pool = require('./db');
const app = require('./server');

describe('GET /health', () => {
  it('returns 200 without querying the database', async () => {
    const res = await request(app).get('/health');

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
    expect(pool.query).not.toHaveBeenCalled();
    expect(pool.connect).not.toHaveBeenCalled();
  });
});
