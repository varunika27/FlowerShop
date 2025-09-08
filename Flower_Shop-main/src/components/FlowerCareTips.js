import React, { useState } from 'react';
import './FlowerCareTips.css';

const FlowerCareTips = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('care');

  const careTips = [
    {
      title: "💧 Daily Water Care",
      tips: [
        "Change water every 2-3 days",
        "Use clean, lukewarm water",
        "Add flower food if provided",
        "Trim stems at an angle under running water"
      ]
    },
    {
      title: "✂️ Stem Maintenance",
      tips: [
        "Cut stems at a 45-degree angle",
        "Remove leaves below waterline",
        "Re-cut stems every few days",
        "Use sharp, clean garden shears"
      ]
    },
    {
      title: "🌡️ Environment",
      tips: [
        "Keep away from direct sunlight",
        "Avoid heat sources and drafts",
        "Maintain cool room temperature",
        "Ensure good air circulation"
      ]
    },
    {
      title: "🌸 Flower-Specific Tips",
      tips: [
        "Roses: Remove outer petals if wilted",
        "Tulips: Cut stems short, they continue growing",
        "Lilies: Remove pollen to prevent staining",
        "Orchids: Mist lightly, avoid overwatering"
      ]
    }
  ];

  const seasonalAdvice = [
    {
      season: "🌸 Spring",
      flowers: "Tulips, Daffodils, Cherry Blossoms",
      care: "Perfect season for fresh blooms. Keep in cool areas as temperatures rise."
    },
    {
      season: "☀️ Summer",
      flowers: "Sunflowers, Roses, Lilies",
      care: "Extra hydration needed. Change water more frequently in hot weather."
    },
    {
      season: "🍂 Autumn",
      flowers: "Chrysanthemums, Marigolds, Asters",
      care: "Great for longer-lasting arrangements. Maintain consistent temperature."
    },
    {
      season: "❄️ Winter",
      flowers: "Poinsettias, Amaryllis, Winter Roses",
      care: "Protect from cold drafts. Indoor heating can dry flowers quickly."
    }
  ];

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="care-tips-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🌺 Flower Care Guide</h2>
          <button onClick={onClose} className="close-btn">×</button>
        </div>
        
        <div className="tabs">
          <button 
            className={activeTab === 'care' ? 'active' : ''}
            onClick={() => setActiveTab('care')}
          >
            Care Tips
          </button>
          <button 
            className={activeTab === 'seasonal' ? 'active' : ''}
            onClick={() => setActiveTab('seasonal')}
          >
            Seasonal Guide
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'care' && (
            <div className="care-tips-grid">
              {careTips.map((section, index) => (
                <div key={index} className="care-section">
                  <h3>{section.title}</h3>
                  <ul>
                    {section.tips.map((tip, tipIndex) => (
                      <li key={tipIndex}>{tip}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'seasonal' && (
            <div className="seasonal-guide">
              {seasonalAdvice.map((season, index) => (
                <div key={index} className="season-card">
                  <h3>{season.season}</h3>
                  <p className="season-flowers"><strong>Popular Flowers:</strong> {season.flowers}</p>
                  <p className="season-care">{season.care}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <p>💡 <strong>Pro Tip:</strong> Always handle flowers gently and enjoy their natural beauty!</p>
        </div>
      </div>
    </div>
  );
};

export default FlowerCareTips;
