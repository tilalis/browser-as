// open.html?group=<title>&url=<http(s) url>: moves this tab into the named group, then goes to the url.
const params = new URLSearchParams(location.search);
const title = params.get('group');
const url = params.get('url');

async function joinGroup() {
  const tab = await chrome.tabs.getCurrent();
  const [group] = await chrome.tabGroups.query({ title, windowId: tab.windowId });
  if (group) return chrome.tabs.group({ tabIds: tab.id, groupId: group.id });
  const groupId = await chrome.tabs.group({ tabIds: tab.id, createProperties: { windowId: tab.windowId } });
  return chrome.tabGroups.update(groupId, { title });
}

if (title && /^https?:\/\//.test(url)) {
  joinGroup().catch(console.error).finally(() => location.replace(url));
}
