import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import AuthForm from './AuthForm';

const FIELDS = [
	{ name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
	{
		name: 'password',
		label: 'Password',
		type: 'password',
		autoComplete: 'current-password',
	},
];

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await api.post('/users/login', formData);

            // Store the token in localStorage
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            // Redirect to home page
            navigate('/');
        } catch (error) {
            setError(error.response?.data?.error || 'Invalid credentials');
        }
    };

    return (
        <AuthForm
            title="Log in"
            error={error}
            fields={FIELDS}
            values={formData}
            onChange={handleChange}
            onSubmit={handleSubmit}
        />
    );
};

export default Login;
