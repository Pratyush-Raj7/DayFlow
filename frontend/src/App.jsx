
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";
import "./App.css";
import EmployeeProfile from "./pages/EmployeeProfile";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Employee from "./pages/Employee";
import Attendance from "./pages/Attendance";
import Timeoff from "./pages/Timeoff";
import Layout from "./components/layout";
import HRTimeoff from "./pages/HRTimeoff";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Login */}
                <Route
                    path="/login"
                    element={<Login />}
                />

                {/* HRMS Application */}
                <Route element={<Layout />}>

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                    <Route
                        path="/employees"
                        element={<Employee />}
                    />
                    <Route
                        path="/employees/:id"
                        element={<EmployeeProfile />}
                    />

                    <Route
                        path="/attendance"
                        element={<Attendance />}
                    />

                    <Route
                        path="/time-off"
                        element={<Timeoff />}
                    />
                    <Route
                        path="/hr/timeoff"
                        element={<HRTimeoff />}
                    />

                </Route>

                {/* Default */}
                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/dashboard"
                            replace
                        />
                    }
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;