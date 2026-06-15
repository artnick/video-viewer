import './main.css';
import { Feed } from './components/Feed';

document.addEventListener('DOMContentLoaded', async () => {
  const root = document.querySelector<HTMLElement>('#app') ?? document.body;
  const feed = new Feed(root);
  await feed.init();
});
