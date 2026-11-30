import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CaseProvider } from './store/CaseStore'
import Landing from './pages/Landing'
import NewCase from './pages/NewCase'
import Interview from './pages/Interview'
import ClickBurst from './components/ClickBurst'

export default function App() {
  return (
    <CaseProvider>
      <ClickBurst />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/new" element={<NewCase />} />
          <Route path="/case/:caseId/interview" element={<Interview />} />
          <Route path="*" element={<Landing />} />
        </Routes>
      </BrowserRouter>
    </CaseProvider>
  )
}
