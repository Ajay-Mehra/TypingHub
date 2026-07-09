import React from 'react';
import './Welcome.css';

const Welcome: React.FC = () => {
  return (
    <div className="welcome-section">
      <h2>Welcome to TypingHub Admin Dashboard</h2>
      
      <div className="welcome-content">
        <p className="welcome-intro">
          As an administrator, you play a crucial role in shaping the future of thousands of aspirants preparing for government exams like SSC, RRB, and CPCT.
        </p>
        
        <div className="welcome-cards">
          <div className="welcome-card">
            <div className="card-icon blue">📝</div>
            <h3>Manage Passages</h3>
            <p>Create, edit, and organize typing passages for effective practice sessions.</p>
          </div>
          
          <div className="welcome-card">
            <div className="card-icon green">🎯</div>
            <h3>Assign Tests</h3>
            <p>Assign passages to different test categories and difficulty levels.</p>
          </div>
          
          <div className="welcome-card">
            <div className="card-icon orange">📊</div>
            <h3>Monitor Progress</h3>
            <p>Oversee user performance and ensure quality learning experience.</p>
          </div>
          
          <div className="welcome-card">
            <div className="card-icon purple">👥</div>
            <h3>Team Collaboration</h3>
            <p>Work with sub-admins to manage content efficiently.</p>
          </div>
        </div>
        
        <div className="motivational-box">
          <p>
            <strong>Your Contribution Matters!</strong> Every passage you create, every test you assign, helps aspirants achieve their dream government jobs.
            Let's build a better learning experience together! 🚀
          </p>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
