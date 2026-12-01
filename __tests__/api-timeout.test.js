jest.mock('@react-native-async-storage/async-storage', () => ({getItem: jest.fn(), removeItem: jest.fn()}));
jest.mock('expo-secure-store', () => ({getItemAsync: jest.fn(async () => null)}));
jest.mock('../src/utils/storageAdapter', () => ({storage: {getItem: jest.fn(async () => null)}}));
import {api, getApiActivitySnapshot} from '../src/utils/api';
const activity = require('../src/utils/apiActivity.cjs');
const flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
const response = data => ({ok: true, status: 200, text: async () => JSON.stringify(data)});
beforeEach(() => { jest.useFakeTimers(); global.fetch = jest.fn(); });
afterEach(() => { jest.runOnlyPendingTimers(); jest.useRealTimers(); jest.restoreAllMocks(); });
test.each(['headers', 'body'])('stalled login %s stops loading and permits a retry', async stage => {
    let signal;
    fetch.mockImplementation((_url, opts) => {
        signal = opts.signal;
        return stage === 'headers' ? new Promise(() => {}) : Promise.resolve({ok: true, text: () => new Promise(() => {})});
    });
    const pending = api.login({email: 'fixture@example.invalid', password: 'synthetic'});
    const failure = expect(pending).rejects.toThrow('server took too long');
    await flush();
    expect(getApiActivitySnapshot()).toBe(true);
    jest.advanceTimersByTime(60000);
    await failure;
    expect(signal.aborted).toBe(true);
    expect(activity.getActiveRequestCount()).toBe(0);
    jest.advanceTimersByTime(150);
    expect(getApiActivitySnapshot()).toBe(false);
    fetch.mockResolvedValue(response({user: {id: 1}, token: 'fixture'}));
    await expect(api.login({})).resolves.toEqual({user: {id: 1}, token: 'fixture'});
});
test('successful requests clear their deadline and retain server errors', async () => {
    fetch.mockResolvedValue(response({user: {id: 1}}));
    await expect(api.login({})).resolves.toEqual({user: {id: 1}});
    jest.advanceTimersByTime(150);
    expect(jest.getTimerCount()).toBe(0);
    fetch.mockResolvedValue({ok: false, status: 401, text: async () => JSON.stringify({error: 'Invalid credentials'})});
    await expect(api.login({})).rejects.toMatchObject({status: 401, message: 'Invalid credentials'});
});
test('caller cancellation reaches fetch and releases loading', async () => {
    const controller = new AbortController();
    fetch.mockImplementation((_url, opts) => new Promise((_, reject) => opts.signal.addEventListener('abort', () => reject(new Error('aborted')))));
    const pending = api.listChildren({signal: controller.signal});
    const failure = expect(pending).rejects.toThrow('Could not connect');
    await flush(); controller.abort(); await failure;
    expect(activity.getActiveRequestCount()).toBe(0);
});

// Execute the actual login handoff with isolated storage/profile failures.
const appSource = require('fs').readFileSync(require('path').join(__dirname, '../src/App.js'), 'utf8');
const ast = require('@babel/parser').parse(appSource, {sourceType: 'module', plugins: ['jsx']});
let handoff;
require('@babel/traverse').default(ast, {VariableDeclarator(path) {
    if (path.node.id.name === 'handleLoginSuccess') handoff = appSource.slice(path.node.init.start, path.node.init.end);
}});
test.each(['storage', 'children'])('login stays unauthenticated if %s fails', async stage => {
    const error = new Error('unavailable');
    const setToken = jest.fn(async () => { if (stage === 'storage') throw error; });
    const applyUser = jest.fn(), authenticated = jest.fn();
    const loadChildren = jest.fn(async () => { if (stage === 'children') throw error; });
    const run = new Function('setToken', 'applyUser', 'loadChildren', 'setIsAuthenticated', 'return (' + handoff + ')')(setToken, applyUser, loadChildren, authenticated);
    await expect(run({id: 1}, 'fixture')).rejects.toBe(error);
    expect(authenticated).not.toHaveBeenCalled();
    if (stage === 'storage') expect(loadChildren).not.toHaveBeenCalled();
});

test('profile fetch errors propagate to the login handoff', async () => {
    let source;
    require('@babel/traverse').default(ast, {VariableDeclarator(path) {
        if (path.node.id.name === 'loadChildren') source = appSource.slice(path.node.init.start, path.node.init.end);
    }});
    const error = new Error('profile request timed out');
    const profiles = jest.fn(), select = jest.fn();
    const run = new Function('api', 'childToProfile', 'setProfiles', 'selectProfile', 'scheduleUpcomingVaccineReminders', 'console', 'return (' + source + ')')(
        {listChildren: async () => {throw error;}}, x => x, profiles, select, jest.fn(), {log: jest.fn()});
    await expect(run()).rejects.toBe(error);
    expect(profiles).not.toHaveBeenCalled();
    expect(select).not.toHaveBeenCalled();
});
test('successful login stores the token and loads profiles before opening the dashboard', async () => {
    const order = [];
    const run = new Function('setToken', 'applyUser', 'loadChildren', 'setIsAuthenticated', 'return (' + handoff + ')')(
        async () => order.push('token'), () => order.push('user'), async () => order.push('children'), () => order.push('dashboard'));
    await run({id: 1}, 'fixture');
    expect(order).toEqual(['token', 'user', 'children', 'dashboard']);
});
