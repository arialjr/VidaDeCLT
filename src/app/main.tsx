import { createRoot } from 'react-dom/client'
import { useState, useEffect } from 'react'
import { Maximize, Minimize, Volume2, VolumeX, Download, Upload, Trash2 } from 'lucide-react'
import '@fontsource/jersey-10/latin-400.css'
import '@fontsource-variable/nunito-sans'
import './style.css'
import { Logo, PixelIcon } from '../ui/Logo'
import { Avatar, Modal } from '../ui/common'
import { beep } from '../ui/sound'
import { replace, useSession, load } from '../store'
import { download, parseFile } from '../persistence'
import { createGame } from '../game/engine'
import { catalog, labels, type Stat } from '../game/models/content'
import type { Game } from '../game/models/state'
import { Dashboard } from '../screens/Dashboard'

function Creation({ close }: { close: () => void }) {
  const [name, setName] = useState(''),
    [avatar, setAvatar] = useState(0)
  const [index, selectProfile] = useState(0)
  const profile = catalog.profiles[index]
  return (
    <Modal title="Novo jogo" close={close}>
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault()
          if (
            name.trim() &&
            (await replace(
              createGame(name, avatar, crypto.getRandomValues(new Uint32Array(1))[0], profile.id),
            ))
          )
            close()
        }}
      >
        <label>
          Nome no crachá
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={24}
            placeholder="Como vão te chamar?"
            autoComplete="off"
          />
        </label>
        <fieldset>
          <legend>Escolha seu avatar</legend>
          <div className="flex gap-2 mt-2">
            {[0, 1, 2, 3].map((n) => (
              <button
                className="face"
                type="button"
                key={n}
                aria-label={'Avatar ' + (n + 1)}
                aria-pressed={avatar === n}
                onClick={() => setAvatar(n)}
              >
                <Avatar index={n} />
              </button>
            ))}
          </div>
        </fieldset>
        <div className="well">
          {catalog.profiles.length > 1 ? (
            <label>
              Perfil{' '}
              <select value={index} onChange={(e) => selectProfile(Number(e.target.value))}>
                {catalog.profiles.map((p, i) => (
                  <option key={p.id} value={i}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <h3>Perfil · {profile.name}</h3>
          )}
          <p>{profile.description}</p>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {Object.entries(profile.stats).map(([k, v]) => (
              <div className="flex justify-between" key={k}>
                {labels[k as Stat]} <b>{v}</b>
              </div>
            ))}
          </div>
        </div>
        <p>Você começa sem emprego, com R$ 1.500 no bolso e R$ 800 em contas por mês.</p>
        <button className="primary" disabled={!name.trim()}>
          Começar carreira
        </button>
      </form>
    </Modal>
  )
}
type Page = 'new' | 'load' | 'settings' | 'reset' | 'delete' | 'import' | null
function setting(key: string, defaultValue: boolean) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? String(defaultValue)) === true
  } catch {
    return defaultValue
  }
}
function App() {
  const { game, menu, busy, error, offline } = useSession()
  const [page, set] = useState<Page>(null),
    [candidate, stage] = useState<Game | null>(null)
  const [sound, soundOn] = useState(() => setting('som', true)),
    [motion, motionOn] = useState(() =>
      setting('movimento', !matchMedia('(prefers-reduced-motion: reduce)').matches),
    )
  const [full, setFull] = useState(!!document.fullscreenElement)
  const [problem, warn] = useState('')
  useEffect(() => {
    const onChange = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem('som', JSON.stringify(sound))
      localStorage.setItem('movimento', JSON.stringify(motion))
    } catch {
      /* Preferences stay in memory. */
    }
  }, [sound, motion])
  const close = () => {
    set(null)
    stage(null)
    warn('')
  }
  const resume = () => {
    close()
    useSession.setState({ menu: false })
  }
  const start = () => set(game ? 'reset' : 'new')
  const toggle = () => {
    if (!sound) beep(true, true)
    soundOn(!sound)
  }
  return (
    <div
      className={motion ? '' : 'still'}
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest('button')) beep(sound)
      }}
    >
      {menu ? (
        <main className="title-screen">
          <div className="tools">
            <button
              className="icon"
              aria-label={sound ? 'Desativar som' : 'Ativar som'}
              onClick={toggle}
            >
              {sound ? <Volume2 /> : <VolumeX />}
            </button>
            {document.fullscreenEnabled && (
              <button
                className="icon"
                aria-label={full ? 'Sair da tela cheia' : 'Tela cheia'}
                onClick={() =>
                  void (
                    full ? document.exitFullscreen() : document.documentElement.requestFullscreen()
                  ).catch(() =>
                    useSession.setState({ error: 'Tela cheia indisponível neste navegador.' }),
                  )
                }
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            )}
          </div>
          <div className="title-content">
            <Logo />
            <nav aria-label="Menu principal" className="menu">
              <button className="start" disabled={busy} onClick={game ? resume : start}>
                <PixelIcon name="play" />
                {game ? 'Continuar' : 'Novo jogo'}
              </button>
              <button disabled={busy} onClick={game ? start : () => set('load')}>
                <PixelIcon name={game ? 'plus' : 'folder'} />
                {game ? 'Novo jogo' : 'Carregar jogo'}
              </button>
              <button onClick={() => set('settings')}>
                <PixelIcon name="gear" />
                Configurações
              </button>
            </nav>
          </div>
          <footer>
            <span>v0.1.0</span>
          </footer>
        </main>
      ) : (
        game && <Dashboard game={game} settings={() => set('settings')} />
      )}
      {page === 'new' && <Creation close={close} />}
      {(page === 'load' || page === 'settings') && (
        <Modal title={page === 'load' ? 'Carregar jogo' : 'Configurações'} close={close}>
          <div className="stack">
            {page === 'settings' && (
              <>
                <label className="option">
                  Efeitos sonoros
                  <input type="checkbox" checked={sound} onChange={toggle} />
                </label>
                <label className="option">
                  Animações
                  <input type="checkbox" checked={motion} onChange={() => motionOn(!motion)} />
                </label>
                <hr />
              </>
            )}
            {game && (
              <div className="flex gap-3 items-center">
                <Avatar index={game.avatar} />
                <div>
                  <h3>{game.name}</h3>Dia {game.day} · Nível {game.level}
                </div>
              </div>
            )}
            <p>
              {offline
                ? 'Salvamento automático indisponível. Exporte o jogo antes de sair.'
                : game
                  ? 'O jogo é salvo neste navegador a cada decisão. Limpar os dados do site apaga o progresso.'
                  : 'Importe uma partida em JSON de até 1 MB. Você também pode começar pelo botão Novo jogo do menu.'}
            </p>
            {game && (
              <button onClick={() => download(game)}>
                <Download /> Exportar jogo
              </button>
            )}
            <label className="file-button">
              <Upload /> Importar jogo
              <input
                type="file"
                accept=".json,application/json"
                aria-label="Importar jogo"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (!file) return
                  try {
                    stage(await parseFile(file))
                    set('import')
                    warn('')
                  } catch (err) {
                    warn((err as Error).message)
                  }
                }}
              />
            </label>
            {problem && (
              <p className="danger" role="alert">
                {problem}
              </p>
            )}
            {game && (
              <button className="danger" onClick={() => set('delete')}>
                <Trash2 />
                Excluir partida
              </button>
            )}
            {!menu && (
              <button
                onClick={() => {
                  close()
                  useSession.setState({ menu: true })
                }}
              >
                Voltar ao menu
              </button>
            )}
          </div>
        </Modal>
      )}
      {(page === 'reset' || page === 'delete' || page === 'import') && (
        <Modal
          title={
            page === 'import'
              ? 'Importar partida?'
              : page === 'reset'
                ? 'Começar de novo?'
                : 'Excluir partida?'
          }
          close={close}
        >
          <div className="stack">
            {candidate && (
              <p>
                {candidate.name} · Dia {candidate.day} · Nível {candidate.level}
              </p>
            )}
            {game && (
              <p>
                {page === 'delete'
                  ? 'A partida e o backup serão apagados deste navegador.'
                  : page === 'reset'
                    ? 'A partida atual será substituída ao começar a nova carreira.'
                    : 'A partida importada substituirá o progresso atual.'}
              </p>
            )}
            <button
              className="primary"
              onClick={async () => {
                if (page === 'reset') set('new')
                else if (await replace(page === 'delete' ? null : candidate)) close()
              }}
            >
              {page === 'reset'
                ? 'Criar personagem'
                : page === 'import'
                  ? 'Confirmar importação'
                  : 'Sim, excluir'}
            </button>
            <button onClick={close}>Cancelar</button>
          </div>
        </Modal>
      )}
      {error && (
        <div className="toast" role="alert">
          {error}
          <button onClick={() => useSession.setState({ error: '' })}>OK</button>
        </div>
      )}
    </div>
  )
}
void load()
createRoot(document.getElementById('root')!).render(<App />)
