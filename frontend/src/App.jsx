import { useState } from 'react'
import Header from './components/Header'
import TabNav from './components/TabNav'
import ManualInputTab from './tabs/ManualInputTab'
import ResumeUploadTab from './tabs/ResumeUploadTab'
import SkillGapTab from './tabs/SkillGapTab'

function App() {
  const [activeTab, setActiveTab] = useState('manual')
  const [userSkills, setUserSkills] = useState([])
  const [lastRecommendations, setLastRecommendations] = useState([])

  const handleRecommendations = (skills, recommendations) => {
    setUserSkills(skills)
    setLastRecommendations(recommendations)
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6 flex justify-center">
          <TabNav active={activeTab} onChange={setActiveTab} />
        </div>

        {activeTab === 'manual' && <ManualInputTab onRecommendations={handleRecommendations} />}
        {activeTab === 'resume' && <ResumeUploadTab onRecommendations={handleRecommendations} />}
        {activeTab === 'gap' && (
          <SkillGapTab userSkills={userSkills} lastRecommendations={lastRecommendations} />
        )}
      </main>
    </div>
  )
}

export default App
