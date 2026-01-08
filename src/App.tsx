import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout';
import { Calculator, SavedMedications, Info } from './pages';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Calculator />} />
          <Route path="/saved-medications" element={<SavedMedications />} />
          <Route path="/info" element={<Info />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
