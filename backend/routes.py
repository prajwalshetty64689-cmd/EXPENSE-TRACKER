from flask import Blueprint, jsonify, request, session
from flask_login import login_user, current_user, logout_user, login_required
from datetime import datetime
from models import db, User, Expense

api = Blueprint('api', __name__)

# Authentication routes
@api.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'success': False, 'message': 'Email already registered'}), 400
    
    user = User(
        name=data['name'],
        email=data['email']
    )
    user.set_password(data['password'])
    
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'success': True, 'message': 'Registration successful'})

@api.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).first()
    
    if user and user.check_password(data['password']):
        login_user(user)
        return jsonify({'success': True, 'user': user.to_dict()})
    
    return jsonify({'success': False, 'message': 'Invalid email or password'}), 401

@api.route('/logout')
@login_required
def logout():
    logout_user()
    return jsonify({'success': True})

@api.route('/user')
@login_required
def get_user():
    return jsonify({'success': True, 'user': current_user.to_dict()})

# Expense routes
@api.route('/expenses', methods=['GET'])
@login_required
def get_expenses():
    expenses = Expense.query.filter_by(user_id=current_user.id).order_by(Expense.date.desc()).all()
    return jsonify({'success': True, 'expenses': [expense.to_dict() for expense in expenses]})

@api.route('/expenses', methods=['POST'])
@login_required
def add_expense():
    data = request.get_json()
    
    expense = Expense(
        user_id=current_user.id,
        amount=float(data['amount']),
        category=data['category'],
        description=data['description'],
        date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
        type=data['type']
    )
    
    db.session.add(expense)
    db.session.commit()
    
    return jsonify({'success': True, 'expense': expense.to_dict()})

@api.route('/expenses/<int:expense_id>', methods=['PUT'])
@login_required
def update_expense(expense_id):
    expense = Expense.query.get_or_404(expense_id)
    
    if expense.user_id != current_user.id:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 403
    
    data = request.get_json()
    
    expense.amount = float(data['amount'])
    expense.category = data['category']
    expense.description = data['description']
    expense.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
    expense.type = data['type']
    
    db.session.commit()
    
    return jsonify({'success': True, 'expense': expense.to_dict()})

@api.route('/expenses/<int:expense_id>', methods=['DELETE'])
@login_required
def delete_expense(expense_id):
    expense = Expense.query.get_or_404(expense_id)
    
    if expense.user_id != current_user.id:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 403
    
    db.session.delete(expense)
    db.session.commit()
    
    return jsonify({'success': True})

# Dashboard statistics
@api.route('/statistics', methods=['GET'])
@login_required
def get_statistics():
    try:
        # Get user's expenses from database
        expenses = Expense.query.filter_by(user_id=current_user.id).all()
        
        total_expenses = sum(e.amount for e in expenses if e.type == 'expense')
        total_income = sum(e.amount for e in expenses if e.type == 'income')
        balance = total_income - total_expenses

        return jsonify({
            'success': True,
            'statistics': {
                'totalExpenses': total_expenses,
                'totalIncome': total_income,
                'balance': balance
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': str(e)
        })

# Category-wise expenses
@api.route('/expenses/by-category')
@login_required
def expenses_by_category():
    expenses = Expense.query.filter_by(user_id=current_user.id, type='expense').all()
    
    categories = {}
    for expense in expenses:
        if expense.category in categories:
            categories[expense.category] += expense.amount
        else:
            categories[expense.category] = expense.amount
    
    return jsonify({
        'success': True,
        'data': [{'category': category, 'amount': amount} for category, amount in categories.items()]
    })

# Monthly expenses
@api.route('/expenses/by-month')
@login_required
def expenses_by_month():
    expenses = Expense.query.filter_by(user_id=current_user.id).all()
    
    monthly_data = {}
    for expense in expenses:
        month_key = expense.date.strftime('%Y-%m')
        if month_key not in monthly_data:
            monthly_data[month_key] = {'expense': 0, 'income': 0}
        
        if expense.type == 'expense':
            monthly_data[month_key]['expense'] += expense.amount
        else:
            monthly_data[month_key]['income'] += expense.amount
    
    sorted_months = sorted(monthly_data.keys())
    
    return jsonify({
        'success': True,
        'data': [
            {
                'month': month,
                'expense': monthly_data[month]['expense'],
                'income': monthly_data[month]['income']
            } for month in sorted_months
        ]
    })