import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ScrollToTop } from './components/layout/ScrollToTop'
import { SiteHeader, SITE_HEADER_OFFSET_CLASS } from './components/layout/SiteHeader'
import { DataInputPage } from './pages/DataInputPage'
import { DatasetPreparePage } from './pages/DatasetPreparePage'
import { DomainRecommendationPage } from './pages/DomainRecommendationPage'
import { ConsistencyReviewPage } from './pages/ConsistencyReviewPage'
import { ExternalDiscoveryPage } from './pages/ExternalDiscoveryPage'
import { SyntheticGenerationPage } from './pages/SyntheticGenerationPage'
import { TaskValidationPage } from './pages/TaskValidationPage'
import { ProjectIntroPage } from './pages/ProjectIntroPage'

function DatasetPrepareRoute() {
  const { key } = useLocation()
  return <DatasetPreparePage key={key} />
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <SiteHeader />
      <div className={SITE_HEADER_OFFSET_CLASS}>
        <Routes>
          <Route path="/" element={<ProjectIntroPage />} />
          <Route path="/input" element={<DataInputPage />} />
          <Route path="/prepare" element={<DatasetPrepareRoute />} />
          <Route path="/domain-recommendation" element={<DomainRecommendationPage />} />
          <Route path="/external-discovery" element={<ExternalDiscoveryPage />} />
          <Route path="/consistency-review" element={<ConsistencyReviewPage />} />
          <Route path="/synthetic-generation" element={<SyntheticGenerationPage />} />
          <Route path="/task-validation" element={<TaskValidationPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
