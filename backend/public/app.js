// Minimal client for the Slack App backend: REST (/api/v1) + socket.io.
const API = '/api/v1';
const NEW_MESSAGE_EVENT = 'newMessage';
const NEW_MESSAGE_RECEIVED_EVENT = 'newMessageReceived';
const JOIN_CHANNEL = 'joinChannel';
const PAGE_SIZE = 20;

const $ = (id) => document.getElementById(id);

const state = {
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  workspace: null,
  channel: null,
  page: 1,
  hasMore: false
};

// ---------- helpers ----------

// The signin response has no user id, but the JWT payload does
function userIdFromToken(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).id;
  } catch {
    return null;
  }
}

function log(label, ok, payload) {
  const entry = document.createElement('div');
  entry.className = 'entry';
  const head = document.createElement('div');
  head.className = ok ? 'ok' : 'err';
  head.textContent = `${ok ? '✓' : '✗'} ${label}`;
  const pre = document.createElement('pre');
  pre.textContent = JSON.stringify(payload, null, 2).slice(0, 600);
  entry.append(head, pre);
  $('log').prepend(entry);
}

async function api(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers['x-access-token'] = state.token;

  const label = `${method} ${API}${path}`;
  try {
    const res = await fetch(API + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    const json = await res.json().catch(() => ({}));
    log(`${res.status} ${label}`, res.ok, json);

    if (!res.ok) {
      const detail = Array.isArray(json.explanation)
        ? `: ${json.explanation.join(', ')}`
        : '';
      throw new Error((json.message || res.statusText) + detail);
    }
    return json.data;
  } catch (err) {
    if (err instanceof TypeError)
      log(`network error ${label}`, false, { message: err.message });
    alert(err.message);
    throw err;
  }
}

const formData = (form) => Object.fromEntries(new FormData(form));

function onSubmit(id, handler) {
  $(id).addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await handler(e.target, formData(e.target));
    } catch {
      /* already reported by api() */
    }
  });
}

function renderList(ul, items, { activeId, label, onClick }) {
  ul.replaceChildren(
    ...items.map((item) => {
      const li = document.createElement('li');
      li.textContent = label(item);
      if (item._id === activeId) li.classList.add('active');
      li.addEventListener('click', () => onClick(item));
      return li;
    })
  );
}

// ---------- auth ----------

function renderAuth() {
  const signedIn = Boolean(state.token);
  $('user-pill').textContent = signedIn
    ? state.user?.email || 'signed in'
    : 'signed out';
  $('signout-btn').hidden = !signedIn;
  $('auth-card').hidden = signedIn;
}

onSubmit('signup-form', async (form, data) => {
  await api('POST', '/users/signup', data);
  alert('Account created – now sign in.');
  form.reset();
});

onSubmit('signin-form', async (form, data) => {
  const res = await api('POST', '/users/signin', data);
  state.token = res.token;
  state.user = {
    id: userIdFromToken(res.token),
    email: res.email,
    username: res.username
  };
  localStorage.setItem('token', state.token);
  localStorage.setItem('user', JSON.stringify(state.user));
  form.reset();
  renderAuth();
  socket.connect();
  await loadWorkspaces();
});

$('signout-btn').addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  state.token = state.user = state.workspace = state.channel = null;
  socket.disconnect();
  renderAuth();
  renderWorkspaces([]);
  selectWorkspace(null);
});

// ---------- workspaces ----------

let workspaces = [];

function renderWorkspaces(list) {
  workspaces = list;
  $('workspace-empty').hidden = list.length > 0;
  $('workspace-empty').textContent = state.token
    ? 'No workspaces yet.'
    : 'Sign in to load workspaces.';
  renderList($('workspace-list'), list, {
    activeId: state.workspace?._id,
    label: (w) => w.name,
    onClick: selectWorkspace
  });
}

async function loadWorkspaces() {
  renderWorkspaces(await api('GET', '/workspace'));
}

function describeWorkspace(w) {
  const me = w.members?.find(
    (m) => (m.memberId?._id || m.memberId) === state.user?.id
  );
  return `id: ${w._id}\njoin code: ${w.joinCode}\nmembers: ${w.members?.length ?? 0}\nyour role: ${me?.role ?? '?'}`;
}

async function selectWorkspace(w) {
  state.workspace = w;
  state.channel = null;
  $('workspace-info').textContent = w ? describeWorkspace(w) : 'None selected.';
  $('workspace-info').style.whiteSpace = 'pre-wrap';
  renderWorkspaces(workspaces);
  await loadChannels();
  renderChat();
}

onSubmit('workspace-create-form', async (form, data) => {
  if (!data.description) delete data.description;
  await api('POST', '/workspace', data);
  form.reset();
  await loadWorkspaces();
});

onSubmit('workspace-update-form', async (form, data) => {
  if (!state.workspace) return alert('Select a workspace first');
  const body = Object.fromEntries(Object.entries(data).filter(([, v]) => v));
  await api('PUT', `/workspace/${state.workspace._id}`, body);
  form.reset();
  await loadWorkspaces();
  await selectWorkspace(
    workspaces.find((w) => w._id === state.workspace._id) ?? null
  );
});

onSubmit('workspace-delete-form', async () => {
  if (!state.workspace) return alert('Select a workspace first');
  if (!confirm(`Delete "${state.workspace.name}"?`)) return;
  await api('DELETE', `/workspace/${state.workspace._id}`);
  await loadWorkspaces();
  await selectWorkspace(null);
});

onSubmit('member-add-form', async (form, data) => {
  if (!state.workspace) return alert('Select a workspace first');
  await api('POST', `/workspace/${state.workspace._id}/members`, data);
  form.reset();
  await loadWorkspaces();
});

onSubmit('member-check-form', async () => {
  if (!state.workspace) return alert('Select a workspace first');
  const user = await api('GET', `/members/workspace/${state.workspace._id}`);
  alert(`Member of workspace: ${user.username} (${user.email})`);
});

onSubmit('joincode-form', async (form, data) => {
  const w = await api(
    'GET',
    `/workspace/join/${encodeURIComponent(data.joinCode)}`
  );
  alert(`Found "${w.name}" (${w._id})`);
});

// ---------- channels ----------

let channels = [];

function renderChannels() {
  $('channel-empty').hidden = channels.length > 0;
  $('channel-empty').textContent = state.workspace
    ? 'No channels.'
    : 'Select a workspace.';
  renderList($('channel-list'), channels, {
    activeId: state.channel?._id,
    label: (c) => `# ${c.name}`,
    onClick: selectChannel
  });
}

// The workspace list only has channel ids, so fetch each for its name
async function loadChannels() {
  channels = [];
  if (state.workspace?.channels?.length) {
    channels = await Promise.all(
      state.workspace.channels.map((id) => api('GET', `/channels/${id}`))
    );
  }
  renderChannels();
}

onSubmit('channel-add-form', async (form, data) => {
  if (!state.workspace) return alert('Select a workspace first');
  await api('POST', `/workspace/${state.workspace._id}/channels`, data);
  form.reset();
  await loadWorkspaces();
  await selectWorkspace(
    workspaces.find((w) => w._id === state.workspace._id) ?? null
  );
});

// ---------- chat ----------

// REST messages have a populated sender; socket messages only carry the id,
// so fall back to the workspace's (populated) member list
function senderName(sender) {
  if (sender?.username) return sender.username;
  if (sender === state.user?.id) return state.user.username;
  const member = state.workspace?.members?.find(
    (x) => x.memberId?._id === sender
  );
  return member?.memberId?.username || 'someone';
}

function messageNode(m) {
  const div = document.createElement('div');
  div.className = 'msg';
  if (m._id) div.dataset.id = m._id;
  const meta = document.createElement('div');
  meta.className = 'meta';
  const who = document.createElement('b');
  who.textContent = senderName(m.senderId);
  meta.append(who, ` · ${new Date(m.createdAt).toLocaleString()}`);
  const body = document.createElement('div');
  body.className = 'body';
  body.textContent = m.body;
  div.append(meta, body);
  return div;
}

// The room broadcast also reaches the sender, so skip messages already shown
function appendMessage(m) {
  const box = $('messages');
  if (m._id && box.querySelector(`[data-id="${m._id}"]`)) return;
  box.append(messageNode(m));
  box.scrollTop = box.scrollHeight;
}

function joinChannelRoom(channelId) {
  socket.emit(JOIN_CHANNEL, { channelId }, (res) =>
    log(`socket ack ${JOIN_CHANNEL}`, res?.success, res)
  );
}

function renderChat() {
  const hasChannel = Boolean(state.channel);
  $('chat-title').textContent = hasChannel
    ? `# ${state.channel.name}`
    : 'Select a channel';
  $('composer-input').disabled = $('send-btn').disabled = !hasChannel;
  $('messages').replaceChildren();
  renderChannels();
}

function loadOlderButton() {
  const btn = document.createElement('button');
  btn.className = 'secondary';
  btn.id = 'older-btn';
  btn.textContent = 'Load older messages';
  btn.addEventListener('click', async () => {
    state.page += 1;
    await loadMessages();
  });
  return btn;
}

async function loadMessages() {
  const box = $('messages');
  const { channel, page } = state;
  const msgs = await api(
    'GET',
    `/messages/${channel._id}?page=${page}&limit=${PAGE_SIZE}`
  );
  if (channel !== state.channel) return; // user switched channels meanwhile

  state.hasMore = msgs.length === PAGE_SIZE;
  $('older-btn')?.remove();

  // API returns newest first; show oldest first, with older pages above
  const nodes = msgs.slice().reverse().map(messageNode);
  const prevHeight = box.scrollHeight;
  box.prepend(...nodes);
  if (state.hasMore) box.prepend(loadOlderButton());

  // first page: jump to bottom; older pages: keep scroll position
  box.scrollTop = page === 1 ? box.scrollHeight : box.scrollHeight - prevHeight;
}

async function selectChannel(c) {
  state.channel = c;
  state.page = 1;
  renderChat();
  joinChannelRoom(c._id);
  await loadMessages();
}

$('composer').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('composer-input');
  const body = input.value.trim();
  if (!body || !state.channel) return;

  const payload = {
    body,
    channelId: state.channel._id
  };

  socket.emit(NEW_MESSAGE_EVENT, payload, (res) => {
    log(`socket ack ${NEW_MESSAGE_EVENT}`, res?.success, res);
    if (!res?.success) return alert(res?.message || 'Message failed');
    appendMessage(res.data);
  });
  input.value = '';
});

// ---------- socket ----------

// Messages arrive via the channel room (joinChannel). There is no leave handler yet,
// so the channel check in the listener below still matters after switching channels.
// The JWT goes in the handshake; the server rejects the connection without a valid one.
// autoConnect is off so we only connect once signed in, and `auth` as a function
// means reconnects always send the current token.
const socket = io({
  autoConnect: false,
  auth: (cb) => cb({ token: state.token })
});

socket.on('connect', () => {
  $('socket-pill').textContent = 'socket: on';
  $('socket-pill').classList.add('on');
  // rooms are lost on reconnect, so rejoin the open channel
  if (state.channel) joinChannelRoom(state.channel._id);
});

socket.on('disconnect', () => {
  $('socket-pill').textContent = 'socket: off';
  $('socket-pill').classList.remove('on');
});

socket.on('connect_error', (err) => {
  $('socket-pill').textContent = `socket: ${err.message}`;
  $('socket-pill').classList.remove('on');
  log('socket connect_error', false, { message: err.message });
});

socket.on(NEW_MESSAGE_RECEIVED_EVENT, (m) => {
  log(`socket event ${NEW_MESSAGE_RECEIVED_EVENT}`, true, m);
  if (!state.channel || m.channelId !== state.channel._id) return;
  appendMessage(m);
});

// ---------- init ----------

renderAuth();
if (state.token) {
  socket.connect();
  loadWorkspaces().catch(() => {
    // token expired or invalid
    $('signout-btn').click();
  });
}
