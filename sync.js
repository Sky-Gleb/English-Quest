/* Optional cross-device synchronisation. No network activity until a parent
 * signs into their own Supabase project. All existing reports stay local.
 * Only a publishable API key is accepted. Row-level security is in sync-setup.sql.
 * The parent's password is never persisted; session tokens are stored locally
 * so the app can sync without asking the child to log in again. */
'use strict';
window.QuestSync = (() => {
    const PREFIX = 'englishQuest.report.v1.';
    const CONFIG = 'englishQuest.sync.v1';
    const MAX_BYTES = 8 * 1024 * 1024;
    let running = null;
    const get = () => {
        try {
            return JSON.parse(localStorage.getItem(CONFIG) || 'null');
        }
        catch {
            return null;
        }
    };
    const set = value => localStorage.setItem(CONFIG, JSON.stringify(value));
    const notify = (message) => window.dispatchEvent(new CustomEvent('quest-sync-status', { detail: message }));
    const changed = () => window.dispatchEvent(new Event('quest-reports-changed'));
    const date = v => typeof v === 'string' && Number.isFinite(Date.parse(v));
    const text = (v, max = 1000) => typeof v === 'string' && v.length <= max;
    const count = v => Number.isSafeInteger(v) && v >= 0 && v <= 100000;
    // Reject malformed imports before any report is written. Whitelist fields,
    // so unrelated account details and arbitrary properties never enter reports.
    // Beginner note: Check the shape and limits of each report before allowing an import or a cloud merge.
    function validate(s) {
        if (!s || s.schema !== 1 || !text(s.id, 100) || !/^[a-zA-Z0-9_-]+$/.test(s.id) || !text(s.lessonId, 80) || !text(s.title, 200) || !date(s.startedAt) || !date(s.updatedAt) || !(s.finishedAt === null || date(s.finishedAt)) || !count(s.totalQuestions) || s.totalQuestions > 500 || !Array.isArray(s.questions) || s.questions.length > s.totalQuestions)
            throw Error('Invalid session record');
        const seen = new Set();
        const questions = s.questions.map(q => {
            if (!q || !text(q.id, 50) || seen.has(q.id) || !text(q.mission, 200) || !text(q.skill, 200) || !text(q.prompt) || !(q.expected === null || text(q.expected)) || typeof q.graded !== 'boolean' || !count(q.hints) || !['unfinished', 'correct', 'responded', 'skipped'].includes(q.outcome) || !date(q.firstSeenAt) || !Array.isArray(q.attempts) || q.attempts.length > 10000)
                throw Error('Invalid question record');
            seen.add(q.id);
            const attempts = q.attempts.map(a => {
                if (!a || !(a.answer === null || text(a.answer)) || !(a.correct === null || typeof a.correct === 'boolean'))
                    throw Error('Invalid answer record');
                return { answer: q.graded ? a.answer : null, correct: q.graded ? a.correct : null };
            });
            return {
                id: q.id,
                mission: q.mission,
                skill: q.skill,
                prompt: q.prompt,
                expected: q.graded ? q.expected : null,
                graded: q.graded,
                attempts,
                hints: q.hints,
                outcome: q.outcome,
                firstSeenAt: q.firstSeenAt
            };
        });
        return {
            schema: 1,
            id: s.id,
            lessonId: s.lessonId,
            title: s.title,
            totalQuestions: s.totalQuestions,
            startedAt: s.startedAt,
            updatedAt: s.updatedAt,
            finishedAt: s.finishedAt,
            questions
        };
    }
    // Each play-through has a random ID. Progress only grows within that ID;
    // a partial snapshot must not overwrite a later snapshot from another device.
    // Beginner note: Count recorded progress within a session so older copies do not replace newer ones.
    function version(s) {
        return s.questions.reduce((n, q) => n + 1 + q.attempts.length + q.hints + Number(q.outcome !== 'unfinished'), Number(!!s.finishedAt));
    }
    function compare(a, b) {
        return version(a) - version(b) || Date.parse(a.updatedAt) - Date.parse(b.updatedAt);
    }
    function local() {
        return QuestTracker.readAll().sessions.map(validate);
    }
    // Beginner note: Merge validated sessions by ID instead of counting the same play-through twice.
    function merge(records) {
        const valid = records.map(validate); // Validate whole batch first.
        let added = 0, updated = 0, unchanged = 0;
        for (const s of valid) {
            const key = PREFIX + s.id, raw = localStorage.getItem(key);
            let old = null;
            try {
                if (raw)
                    old = validate(JSON.parse(raw));
            }
            catch { }
            if (old && compare(s, old) <= 0) {
                unchanged++;
                continue;
            }
            localStorage.setItem(key, JSON.stringify(s));
            if (old)
                updated++;
            else
                added++;
        }
        changed();
        return { added, updated, unchanged };
    }
    async function importFile(file) {
        if (!file || file.size > MAX_BYTES)
            throw Error('Choose a JSON report smaller than 8 MB.');
        const data = JSON.parse(await file.text());
        if (data.schema !== 1 || !Array.isArray(data.sessions) || data.sessions.length > 10000)
            throw Error('Not an English Quest JSON report.');
        return merge(data.sessions);
    }
    function backup() {
        return JSON.stringify({ schema: 1, exportedAt: new Date().toISOString(), sessions: local() }, null, 2);
    }
    function config(url, key) {
        const u = new URL(url.trim());
        if (u.protocol !== 'https:' || !/^([a-z0-9]+)\.supabase\.co$/.test(u.hostname) || u.port || u.username || u.password || u.pathname !== '/' || u.search || u.hash)
            throw Error('Enter your HTTPS Supabase project URL.');
        key = key.trim();
        // A modern publishable key, or a legacy JWT explicitly marked anon.
        let valid = /^sb_publishable_[A-Za-z0-9_-]+$/.test(key);
        if (!valid) {
            try {
                valid = JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'anon';
            }
            catch { }
        }
        if (!valid)
            throw Error('Use a publishable or legacy anon key, never a secret/service-role key.');
        return { url: u.origin, key };
    }
    // Beginner note: Make an authenticated HTTPS request with a timeout. The password is not kept in browser storage.
    async function request(c, path, { method = 'GET', body, token, headers = {} } = {}) {
        const controller = new AbortController(), timer = setTimeout(() => controller.abort(), path.startsWith('/functions/') ? 50000 : 15000);
        try {
            const res = await fetch(c.url + path, {
                method,
                headers: {
                    apikey: c.key,
                    ...(token ? { Authorization: 'Bearer ' + token } : {}),
                    ...(body ? { 'Content-Type': 'application/json' } : {}),
                    ...headers
                },
                ...(body ? { body: JSON.stringify(body) } : {}),
                signal: controller.signal,
                cache: 'no-store'
            });
            if (!res.ok) {
                const e = Error('Cloud request failed (' + res.status + '). Check your connection, account and database setup.');
                e.status = res.status;
                throw e;
            }
            return res.status === 204 ? null : await res.json();
        }
        finally {
            clearTimeout(timer);
        }
    }
    function withSession(c, data) {
        if (!data?.access_token || !data?.refresh_token || !data?.user?.id)
            throw Error('No valid sign-in session returned.');
        return {
            ...c,
            access: data.access_token,
            refresh: data.refresh_token,
            userId: data.user.id,
            expires: Date.now() + Number(data.expires_in || 3600) * 1000
        };
    }
    // Beginner note: Sign in and verify access controls before enabling cloud uploads.
    async function connect(url, key, email, password) {
        if (get())
            throw Error('Disconnect the current account first.');
        const c = config(url, key);
        const data = await request(c, '/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
        const auth = withSession(c, data);
        // Verify the live connection BEFORE allowing the first report upload.
        await verifyAuth(auth);
        set(auth);
        return sync();
    }
    // Beginner note: Refresh an expiring access token without asking the learner to sign in.
    async function token(c) {
        if (c.expires > Date.now() + 60000)
            return c;
        const data = await request(c, '/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: c.refresh } });
        const updated = withSession(c, data);
        if (updated.userId !== c.userId)
            throw Error('Cloud account changed.');
        // Do not resurrect a session after the parent has disconnected.
        if (get()?.refresh !== c.refresh)
            throw Error('Connection changed; try again.');
        set(updated);
        return updated;
    }
    // Beginner note: Exchange locally saved reports with the connected private project.
    async function doSync() {
        let c = get();
        if (!c)
            return null;
        notify('Synchronising…');
        c = await token(c);
        const stillConnected = () => get()?.userId === c.userId && get()?.url === c.url;
        const rows = [];
        // Page through the private table rather than silently truncating history.
        for (let offset = 0;; offset += 100) {
            const page = await request(c, `/rest/v1/quest_reports?select=session_id,report&owner=eq.${encodeURIComponent(c.userId)}&order=session_id.asc&limit=100&offset=${offset}`, { token: c.access });
            if (!Array.isArray(page))
                throw Error('Invalid cloud response');
            rows.push(...page);
            if (page.length < 100)
                break;
            if (offset >= 10000)
                throw Error('Too many cloud reports; export a backup.');
        }
        if (!stillConnected())
            throw Error('Disconnected');
        const remote = new Map(rows.map(row => {
            const s = validate(row.report);
            if (s.id !== row.session_id)
                throw Error('Cloud report ID mismatch');
            return [s.id, s];
        }));
        const pulled = merge([...remote.values()]);
        const outgoing = local().filter(s => !remote.has(s.id) || compare(s, remote.get(s.id)) > 0);
        // RPC performs a monotonic upsert on the server, so a delayed upload
        // cannot replace a more complete session. Unique IDs avoid duplicates.
        for (let i = 0; i < outgoing.length; i += 10) {
            if (!stillConnected())
                throw Error('Disconnected');
            await request(c, '/rest/v1/rpc/quest_merge_reports', { method: 'POST', token: c.access, body: { reports: outgoing.slice(i, i + 10) } });
        }
        notify(`Synced ${new Date().toLocaleTimeString()} · ${pulled.added + pulled.updated} downloaded, ${outgoing.length} uploaded.`);
        return { pulled, uploaded: outgoing.length };
    }
    function sync() {
        if (running)
            return running;
        if (!get())
            return Promise.resolve(null);
        // Serialize token refresh and transfers across tabs when available.
        const work = () => doSync();
        running = (navigator.locks?.request ? navigator.locks.request('english-quest-cloud-sync', work) : work()).catch(e => {
            notify(e.message || 'Sync failed; local progress is safe.');
            throw e;
        }).finally(() => {
            running = null;
        });
        return running;
    }
    // A read-only / empty-RPC connection smoke test. Never sends a real
    // report or synthetic student data. This does not prove all RLS policies.
    // Beginner note: Check the signed-in connection and anonymous access before uploading learning records.
    async function verifyAuth(c) {
        const privateRows = await request(c, '/rest/v1/quest_reports?select=owner,session_id&limit=1', { token: c.access });
        if (!Array.isArray(privateRows) || privateRows.some(row => row.owner !== c.userId))
            throw Error('Unexpected account data. Disconnect and review RLS.');
        // No other account's rows should be visible. An empty table is not
        // a complete proof of cross-account isolation; run the SQL audit too.
        const otherRows = await request(c, '/rest/v1/quest_reports?select=session_id&owner=neq.' + encodeURIComponent(c.userId) + '&limit=1', { token: c.access });
        if (!Array.isArray(otherRows) || otherRows.length)
            throw Error('Cross-account access detected. Disconnect immediately.');
        await request(c, '/rest/v1/rpc/quest_merge_reports', { method: 'POST', token: c.access, body: { reports: [] } });
        async function denied(path, options = {}) {
            try {
                await request(c, path, options);
            }
            catch (e) {
                if (e.status === 401 || e.status === 403)
                    return true;
                throw e;
            }
            return false;
        }
        const readDenied = await denied('/rest/v1/quest_reports?select=session_id&limit=1');
        const rpcDenied = await denied('/rest/v1/rpc/quest_merge_reports', { method: 'POST', body: { reports: [] } });
        if (!readDenied || !rpcDenied)
            throw Error('Anonymous access was not explicitly denied. Review database permissions before syncing.');
        return 'Passed: signed-in read, empty merge RPC, no other-owner rows returned, anonymous read and RPC denied. Still verify RLS in SQL and test a two-device transfer.';
    }
    async function verifyConnection() {
        if (running)
            await running;
        const check = async () => {
            let c = get();
            if (!c)
                throw Error('Connect a parent account first.');
            return verifyAuth(await token(c));
        };
        return navigator.locks?.request ? navigator.locks.request('english-quest-cloud-sync', check) : check();
    }
    // Use the existing authenticated session for a private Edge Function.
    // Serialize refresh with cloud sync; never expose tokens or keys to Azure.
    // Beginner note: Expose an authenticated request to other app modules without exposing the server speech key.
    async function authenticatedRequest(path, body, maySend = () => true) {
        if (running)
            await running;
        const work = async () => {
            const c = get();
            if (!c)
                throw Error('Connect a parent account first.');
            const auth = await token(c);
            if (!maySend())
                throw Error('Request cancelled');
            return request(auth, path, { method: 'POST', token: auth.access, body });
        };
        return navigator.locks?.request ? navigator.locks.request('english-quest-cloud-sync', work) : work();
    }
    // Beginner note: Run a synthetic database probe, not a fake student session.
    async function verifyWrite() {
        await verifyConnection();
        const ok = await authenticatedRequest('/rest/v1/rpc/quest_connection_test', {});
        if (ok !== true)
            throw Error('Write/read/delete test failed.');
        const c = get();
        if (!c)
            throw Error('Disconnected');
        try {
            await request(c, '/rest/v1/rpc/quest_connection_test', { method: 'POST', body: {} });
        }
        catch (e) {
            if (e.status === 401 || e.status === 403)
                return 'Passed: live authenticated write/read/delete and anonymous probe denied.';
            throw e;
        }
        throw Error('Anonymous probe was not denied. Review database permissions.');
    }
    // Beginner note: Remove local cloud credentials without deleting learning reports.
    function disconnect() {
        localStorage.removeItem(CONFIG);
        notify('Disconnected. Local reports are retained.');
    }
    function auto() {
        if (!document.hidden && get())
            sync().catch(() => { });
    }
    // Sync only on library/dashboard screens. Offline answers stay local;
    // reconnecting or returning from a lesson triggers the next transfer.
    window.addEventListener('pageshow', auto);
    window.addEventListener('online', auto);
    document.addEventListener('visibilitychange', auto);
    setInterval(auto, 60000);
    return {
        get,
        connect,
        disconnect,
        sync,
        verifyConnection,
        verifyWrite,
        authenticatedRequest,
        backup,
        importFile,
        merge,
        validate,
        version,
        compare
    };
})();
