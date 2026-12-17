import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import AuthForm from './AuthForm';

const FIELDS = [
	{ name: 'name', label: 'Name', autoComplete: 'name' },
	{ name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
	{
		name: 'password',
		label: 'Password',
		type: 'password',
		autoComplete: 'new-password',
	},
	{
		name: 'confirmPassword',
		label: 'Confirm password',
		type: 'password',
		autoComplete: 'new-password',
	},
];

const SignUp = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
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

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        try {
            const response = await api.post('/users/signup', {
                name: formData.name,
                email: formData.email,
                password: formData.password
            });

            // Store the token in localStorage
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            // Redirect to home page
            navigate('/');
        } catch (error) {
            setError(error.response?.data?.error || 'An error occurred during signup');
        }
    };

    return (
        <AuthForm
            title="Sign up"
            error={error}
            fields={FIELDS}
            values={formData}
            onChange={handleChange}
            onSubmit={handleSubmit}
        />
    );
};

export default SignUp;
