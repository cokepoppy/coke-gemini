import { bootstrap } from 'global-agent';
import { ProxyAgent, setGlobalDispatcher } from 'undici';

export const configureProxy = () => {
  const httpsProxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  const httpProxy = process.env.HTTP_PROXY || process.env.http_proxy;
  const proxy = httpsProxy || httpProxy;

  if (!proxy) return;

  process.env.GLOBAL_AGENT_HTTP_PROXY = proxy;
  if (process.env.NO_PROXY || process.env.no_proxy) {
    process.env.GLOBAL_AGENT_NO_PROXY = process.env.NO_PROXY || process.env.no_proxy;
  }

  const agent = new ProxyAgent(proxy);
  setGlobalDispatcher(agent);
  bootstrap();
};
