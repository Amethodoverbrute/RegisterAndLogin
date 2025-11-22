const { DataTypes, Op } = require('sequelize');
const bcrypt = require('bcryptjs');

// 定义用户模型函数，接收sequelize实例作为参数
module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      comment: '用户ID'
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: {
          msg: '用户名不能为空'
        },
        len: {
          args: [3, 50],
          msg: '用户名长度必须在3-50个字符之间'
        }
      },
      comment: '用户名'
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: '密码不能为空'
        }
      },
      comment: '密码（加密存储）',
      // 密码不返回给客户端
      get() {
        return undefined;
      }
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: {
          msg: '邮箱不能为空'
        },
        isEmail: {
          msg: '邮箱格式不正确'
        }
      },
      comment: '邮箱'
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      comment: '手机号'
    },
    nickname: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: '昵称'
    },
    avatar: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '头像URL'
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      comment: '状态：1-激活，0-禁用'
    },
    last_login_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '最后登录时间'
    }
  }, {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { unique: true, fields: ['username'] },
      { unique: true, fields: ['email'] }
    ],
    hooks: {
      // 保存前加密密码
      beforeCreate: async (user) => {
        if (user.password) {
          console.log('Before create hash - password type:', typeof user.password, 'length:', String(user.password).length);
          user.password = await bcrypt.hash(String(user.password), 10);
        }
      },
      beforeUpdate: async (user) => {
        // 使用getDataValue检查原始密码值，避免getter的影响
        const newPassword = user.getDataValue('password');
        // 确保只有当密码是未哈希的短字符串时才进行哈希
        if (newPassword && typeof newPassword === 'string' && newPassword.length < 60) {
          console.log('Before update hash - password type:', typeof newPassword, 'length:', newPassword.length);
          user.password = await bcrypt.hash(newPassword, 10);
        }
      }
    }
  });

  // 验证密码方法
  User.prototype.validatePassword = async function(password) {
    const storedHash = this.getDataValue('password');
    console.log('Validating password:', { inputLength: password.length, hasHash: !!storedHash, hashLength: storedHash?.length });
    const result = await bcrypt.compare(password, storedHash);
    return result;
  };

  // 添加Op操作符到User模型（方便在控制器中使用）
  User.Op = Op;

  return User;
};