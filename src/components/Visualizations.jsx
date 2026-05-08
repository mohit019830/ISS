import React, { useContext } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { DashboardContext } from '../context/DashboardContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const Visualizations = () => {
  const { issData, newsData, theme } = useContext(DashboardContext);
  
  const textColor = theme === 'dark' ? '#f3f4f6' : '#111827';
  const gridColor = theme === 'dark' ? '#374151' : '#e5e7eb';

  const speedChartData = {
    labels: issData.speedHistory.map(h => h.time),
    datasets: [
      {
        label: 'ISS Speed (km/h)',
        data: issData.speedHistory.map(h => h.speed),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 3,
        pointHoverRadius: 6,
      }
    ]
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: textColor }
      },
      title: {
        display: false
      }
    },
    scales: {
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor }
      },
      x: {
        grid: { display: false },
        ticks: { color: textColor }
      }
    }
  };

  const categoryLabels = Object.keys(newsData.categories);
  const categoryValues = Object.values(newsData.categories);

  const doughnutData = {
    labels: categoryLabels.length > 0 ? categoryLabels : ['No Data'],
    datasets: [
      {
        label: '# of Articles',
        data: categoryValues.length > 0 ? categoryValues : [1],
        backgroundColor: [
          '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#22c55e',
          '#06b6d4', '#3b82f6', '#6366f1', '#a855f7', '#ec4899'
        ],
        borderWidth: theme === 'dark' ? 2 : 1,
        borderColor: theme === 'dark' ? '#1f2937' : '#ffffff'
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: { color: textColor }
      }
    }
  };

  return (
    <div className="space-y-6 pt-12 md:pt-0 pb-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400">Data visualizations of current metrics</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            ISS Speed Over Time (Last 30 updates)
          </h3>
          <div className="h-[300px]">
            {issData.speedHistory.length > 1 ? (
              <Line data={speedChartData} options={lineOptions} />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                Collecting speed data points...
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            News Source Distribution
          </h3>
          <div className="h-[300px]">
             {categoryLabels.length > 0 ? (
                <Doughnut data={doughnutData} options={doughnutOptions} />
             ) : (
                <div className="h-full w-full flex items-center justify-center text-gray-500 dark:text-gray-400 animate-pulse">
                  Loading news data...
                </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Visualizations;
