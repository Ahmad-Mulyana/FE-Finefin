export const clearTempData = () => {
  localStorage.removeItem('kuesioner');
};

export const clearUserSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('isOnboarded');
  localStorage.removeItem('is_Onboarded'); // jaga-jaga sampai semua file seragam ke 'isOnboarded'
  clearTempData();
};