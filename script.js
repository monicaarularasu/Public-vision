const API_BASE = "http://localhost:3000/news"; // your backend

const tabs = document.querySelectorAll('.tab');
const newsContainer = document.getElementById('newsContainer');
const dashboardContainer = document.getElementById('dashboardContainer');
let activeTab = 'hot';

const themeToggle = document.querySelector('.theme-toggle');
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  themeToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
});

// Tab switch
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    activeTab = tab.dataset.tab;
    loadContent();
  });
});

// Load content based on tab
async function loadContent() {
  if(activeTab === 'dashboard') {
    newsContainer.style.display = 'none';
    dashboardContainer.style.display = 'flex';
    loadDashboard();
  } else {
    dashboardContainer.style.display = 'none';
    newsContainer.style.display = 'grid';
    let url = `${API_BASE}/hot`;
    if(activeTab==='urgent') url = `${API_BASE}/urgent`;
    if(activeTab==='priority') url = `${API_BASE}/priority`;
    try {
      const res = await fetch(url);
      const data = await res.json();
      renderNews(data);
    } catch(err) {
      newsContainer.innerHTML = `<p style="text-align:center;color:red;">Failed to load news.</p>`;
    }
  }
}

// Render news cards
function renderNews(news) {
  newsContainer.innerHTML = '';
  news.forEach(n => {
    const card = document.createElement('div');
    card.classList.add('news-card');
    card.innerHTML = `
      <div class="news-header">${n.title}</div>
      <div class="news-body">${n.description || ''}</div>
      <div class="news-footer">
        <span>${n.source} • ${new Date(n.timestamp).toLocaleString()}</span>
        <span>
          ${n.isFake ? `<span class="badge fake">FAKE</span>` : ''}
          <span class="badge ${n.sentiment.toLowerCase()}">${n.sentiment}</span>
        </span>
      </div>
    `;
    newsContainer.appendChild(card);
  });
}

// Dashboard metrics
async function loadDashboard() {
  try {
    const res = await fetch(`${API_BASE}/hot`);
    const news = await res.json();

    document.getElementById('totalNews').textContent = news.length;
    document.getElementById('urgentNews').textContent = news.filter(n=>n.urgency==='high').length;
    document.getElementById('fakeNews').textContent = news.filter(n=>n.isFake).length;

    const sentimentCounts = { Positive:0, Negative:0, Neutral:0 };
    news.forEach(n => sentimentCounts[n.sentiment] = (sentimentCounts[n.sentiment] || 0)+1);

    const ctx = document.getElementById('sentimentChart').getContext('2d');
    if(window.sentimentChart) window.sentimentChart.destroy(); // destroy previous chart
    window.sentimentChart = new Chart(ctx, {
      type:'pie',
      data:{
        labels:['Positive','Negative','Neutral'],
        datasets:[{
          label:'Sentiment',
          data:[sentimentCounts.Positive, sentimentCounts.Negative, sentimentCounts.Neutral],
          backgroundColor:['#2ecc71','#e67e22','#95a5a6']
        }]
      },
      options:{ responsive:true }
    });

  } catch(err){
    dashboardContainer.innerHTML = `<p style="text-align:center;color:red;">Failed to load dashboard.</p>`;
  }
}

// Initial load
loadContent();
