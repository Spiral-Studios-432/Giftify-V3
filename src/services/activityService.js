class ActivityService {
  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || '/api';
  }

  async getActivities(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`${this.baseURL}/activities?${queryString}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch activities');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching activities:', error);
      throw error;
    }
  }

  async createActivity(activityData) {
    try {
      const response = await fetch(`${this.baseURL}/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`
        },
        body: JSON.stringify(activityData)
      });

      if (!response.ok) {
        throw new Error('Failed to create activity');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating activity:', error);
      throw error;
    }
  }

  async getActivityStats(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`${this.baseURL}/activities/stats?${queryString}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch activity stats');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching activity stats:', error);
      throw error;
    }
  }

  getAuthToken() {
    return localStorage.getItem('authToken') || '';
  }
}

// Create a singleton instance
const activityService = new ActivityService();

export { activityService };