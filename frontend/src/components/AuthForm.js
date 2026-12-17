import { Alert, Box, Button, Container, TextField, Typography } from '@mui/material';

// The form behind both Log in and Sign up.
function AuthForm({ title, error, fields, values, onChange, onSubmit }) {
	return (
		<Container maxWidth='xs' sx={{ py: { xs: 4, md: 8 } }}>
			<Typography variant='h1' sx={{ fontSize: 48, mb: 3 }}>
				{title}
			</Typography>
			<Box
				component='form'
				onSubmit={onSubmit}
				sx={{ display: 'grid', gap: 2.5 }}>
				{error && <Alert severity='error'>{error}</Alert>}
				{fields.map((field) => (
					<TextField
						key={field.name}
						id={field.name}
						value={values[field.name]}
						onChange={onChange}
						required
						fullWidth
						{...field}
					/>
				))}
				<Button type='submit' variant='contained' sx={{ py: 1.75 }}>
					{title}
				</Button>
			</Box>
		</Container>
	);
}

export default AuthForm;
