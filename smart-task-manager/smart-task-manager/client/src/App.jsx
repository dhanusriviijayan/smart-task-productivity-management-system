import React from 'react';
import { BrowserRouter as Router, Route, Switch } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Register from './pages/Register';
import Login from './pages/Login';
import TaskManagement from './pages/TaskManagement';
import Calendar from './pages/Calendar';
import Notifications from './pages/Notifications';
import Reports from './pages/Reports';
import Layout from './layouts/MainLayout';

const App = () => {
    return (
        <Router>
            <Layout>
                <Switch>
                    <Route path="/" exact component={LandingPage} />
                    <Route path="/dashboard" component={Dashboard} />
                    <Route path="/register" component={Register} />
                    <Route path="/login" component={Login} />
                    <Route path="/tasks" component={TaskManagement} />
                    <Route path="/calendar" component={Calendar} />
                    <Route path="/notifications" component={Notifications} />
                    <Route path="/reports" component={Reports} />
                </Switch>
            </Layout>
        </Router>
    );
};

export default App;