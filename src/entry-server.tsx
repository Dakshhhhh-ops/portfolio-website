import { renderToString } from 'react-dom/server'
import App from './App'
export { headFor, person, routes } from './router'
export { SITE_URL } from './content'

export const render = (url: string) => renderToString(<App url={url} />)
