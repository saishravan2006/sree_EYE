import './style.css'
import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource-variable/playfair-display/wght.css'
import '@fontsource-variable/playfair-display/wght-italic.css'
import {Provider} from '../components/shell'
import type {ReactNode} from 'react'
export const metadata={title:'SREE UNDEREYE',description:'Understand your skin. Treat the cause.',robots:{index:false,follow:false}}
export default function Layout({children}:{children:ReactNode}){return <html lang="en"><body><Provider>{children}</Provider></body></html>}
