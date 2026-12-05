import {createRoot} from 'react-dom/client'
import {Game} from './ui/Game'
import {migrateLegacyStorage} from './storage/AssetStore'
import {memeFaces} from './render/MemeFaceManager'
import './style.css'
migrateLegacyStorage()
void memeFaces.hydrateAll()
createRoot(document.getElementById('root')!).render(<Game/>)
