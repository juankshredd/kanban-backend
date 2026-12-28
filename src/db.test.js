const pool = require('./db');

describe('db pool', () => {
  afterAll(() => pool.end());

  it('logs an idle connection error instead of crashing the process', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

    // Sin un handler de 'error', EventEmitter relanza el error acá mismo.
    expect(() => pool.emit('error', new Error('Connection terminated unexpectedly'))).not.toThrow();
    expect(consoleError).toHaveBeenCalledWith(
      'Idle database connection error:',
      'Connection terminated unexpectedly'
    );

    consoleError.mockRestore();
  });
});
